"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/admin";
import { sendAccountWelcomeEmail, sendPasswordResetEmail } from "@/lib/email/resend";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function normalizeWebsite(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

const COMPANY_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const COMPANY_IMAGE_MAX = 5 * 1024 * 1024;

async function ensureCompanyImagesBucket() {
  const admin = createAdminClient();
  const { data: buckets } = await admin.storage.listBuckets();
  if (!buckets?.some((b) => b.id === "company-images")) {
    await admin.storage.createBucket("company-images", {
      public: true,
      fileSizeLimit: COMPANY_IMAGE_MAX,
      allowedMimeTypes: [...COMPANY_IMAGE_TYPES],
    });
  }
  return admin;
}

async function uploadCompanyImage(file: File, slug: string) {
  if (!COMPANY_IMAGE_TYPES.includes(file.type as (typeof COMPANY_IMAGE_TYPES)[number]) || file.size > COMPANY_IMAGE_MAX) {
    return { ok: false as const, error: "Use a JPG, PNG, or WebP image up to 5 MB." };
  }

  const admin = await ensureCompanyImagesBucket();
  const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
  const imagePath = `${slug || "company"}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await admin.storage.from("company-images").upload(imagePath, file, {
    contentType: file.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (uploadError) {
    return { ok: false as const, error: `Image upload failed: ${uploadError.message}` };
  }
  const { data: publicImage } = admin.storage.from("company-images").getPublicUrl(imagePath);
  return { ok: true as const, url: publicImage.publicUrl, path: imagePath, admin };
}

export async function createCompanyAction(formData: FormData) {
  await requireAdmin();
  // Service role after requireAdmin — avoids RLS false negatives on insert.
  const admin = createAdminClient();

  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim();
  const website = normalizeWebsite(String(formData.get("website") || ""));
  const status = String(formData.get("status") || "active").trim();
  const slug = slugify(String(formData.get("slug") || name));
  const image = formData.get("image");

  if (!name) return { ok: false as const, error: "Company name is required." };
  if (!(image instanceof File) || image.size === 0) {
    return { ok: false as const, error: "Choose a company image from your device." };
  }

  const uploaded = await uploadCompanyImage(image, slug);
  if (!uploaded.ok) return uploaded;

  const { error } = await admin.from("companies").insert({
    name,
    slug,
    tagline: tagline || null,
    website,
    image_url: uploaded.url,
    status: status || "active",
  });

  if (error) {
    await uploaded.admin.storage.from("company-images").remove([uploaded.path]);
    return { ok: false as const, error: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/companies");
  revalidatePath("/companies");
  revalidatePath("/");
  return { ok: true as const };
}

export async function updateCompanyAction(formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const tagline = String(formData.get("tagline") || "").trim();
  const website = normalizeWebsite(String(formData.get("website") || ""));
  const status = String(formData.get("status") || "active").trim();
  const slug = slugify(String(formData.get("slug") || name));
  const image = formData.get("image");

  if (!id || !name) return { ok: false as const, error: "Missing company fields." };

  const patch: {
    name: string;
    slug: string;
    tagline: string | null;
    website: string | null;
    status: string;
    updated_at: string;
    image_url?: string;
  } = {
    name,
    slug,
    tagline: tagline || null,
    website,
    status,
    updated_at: new Date().toISOString(),
  };

  let uploadedPath: string | null = null;

  if (image instanceof File && image.size > 0) {
    const uploaded = await uploadCompanyImage(image, slug);
    if (!uploaded.ok) return uploaded;
    patch.image_url = uploaded.url;
    uploadedPath = uploaded.path;
  }

  const { error } = await admin.from("companies").update(patch).eq("id", id);

  if (error) {
    if (uploadedPath) {
      await admin.storage.from("company-images").remove([uploadedPath]);
    }
    return { ok: false as const, error: error.message };
  }

  revalidatePath("/admin/companies");
  revalidatePath("/companies");
  revalidatePath("/");
  return { ok: true as const };
}

export async function deleteCompanyAction(formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();
  const id = String(formData.get("id") || "");
  if (!id) return { ok: false as const, error: "Missing company id." };

  const { error } = await admin.from("companies").delete().eq("id", id);
  if (error) return { ok: false as const, error: error.message };

  revalidatePath("/admin/companies");
  revalidatePath("/companies");
  revalidatePath("/");
  return { ok: true as const };
}

export async function createAccountAction(formData: FormData) {
  await requireSuperAdmin();

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const fullName = String(formData.get("fullName") || "").trim();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "user");
  const avatar = formData.get("avatar");

  if (!email || password.length < 8 || !fullName) {
    return { ok: false as const, error: "Name, email, and a temporary password of at least 8 characters are required." };
  }
  if (role !== "user" && role !== "admin") {
    return { ok: false as const, error: "Choose either User or Admin. Super admin accounts cannot be created here." };
  }
  if (!(avatar instanceof File) || avatar.size === 0) {
    return { ok: false as const, error: "Choose a profile image from your device." };
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(avatar.type) || avatar.size > 5 * 1024 * 1024) {
    return { ok: false as const, error: "Use a JPG, PNG, or WebP image up to 5 MB." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
    app_metadata: { provisioned_by_super_admin: "true" },
  });

  if (error) return { ok: false as const, error: error.message };
  if (!data.user) return { ok: false as const, error: "Account could not be created." };

  const extension = avatar.type === "image/jpeg" ? "jpg" : avatar.type === "image/png" ? "png" : "webp";
  const imagePath = `${data.user.id}/profile-${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await admin.storage.from("profile-avatars").upload(imagePath, avatar, {
    contentType: avatar.type,
    cacheControl: "3600",
    upsert: false,
  });
  if (uploadError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false as const, error: `Profile image upload failed: ${uploadError.message}` };
  }
  const { data: publicImage } = admin.storage.from("profile-avatars").getPublicUrl(imagePath);

  const { error: profileError } = await admin.from("profiles").upsert({
    id: data.user.id,
    email,
    full_name: fullName,
    role,
    avatar_url: publicImage.publicUrl,
    must_change_password: true,
  });
  if (profileError) {
    await admin.storage.from("profile-avatars").remove([imagePath]);
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false as const, error: `Profile setup failed: ${profileError.message}` };
  }

  const mailed = await sendAccountWelcomeEmail({ to: email, name: fullName, temporaryPassword: password });
  if (!mailed.ok) {
    await admin.from("profiles").delete().eq("id", data.user.id);
    await admin.storage.from("profile-avatars").remove([imagePath]);
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false as const, error: `Account was not kept because the login email could not be sent: ${mailed.error}` };
  }

  revalidatePath("/admin/settings");
  return { ok: true as const };
}

export async function sendPasswordResetAction(formData: FormData) {
  await requireAdmin();

  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!email) return { ok: false as const, error: "Email is required." };

  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.generateLink({
    type: "recovery",
    email,
    options: {
      redirectTo: `${origin}/auth/reset-password`,
    },
  });

  if (error) return { ok: false as const, error: error.message };

  const resetUrl =
    data.properties?.action_link ||
    `${origin}/auth/callback?next=/auth/reset-password`;

  const mailed = await sendPasswordResetEmail({
    to: email,
    resetUrl,
    name: data.user?.user_metadata?.full_name,
  });

  if (!mailed.ok) {
    // Fallback: Supabase native reset email if Resend is not configured
    const supabase = await createClient();
    const { error: fallbackError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/reset-password`,
    });
    if (fallbackError) {
      return { ok: false as const, error: mailed.error + " | " + fallbackError.message };
    }
    return {
      ok: true as const,
      message: "Reset email sent via Supabase (add RESEND_API_KEY for Resend delivery).",
    };
  }

  return { ok: true as const, message: "Password reset email sent with Resend." };
}

export async function promoteSelfToAdminAction() {
  // One-time bootstrap is restricted to the explicitly configured account.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Not signed in." };
  const initialSuperAdminEmail = process.env.INITIAL_SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  if (!initialSuperAdminEmail || user.email?.toLowerCase() !== initialSuperAdminEmail) {
    return { ok: false as const, error: "This account is not configured for initial super admin setup." };
  }

  const admin = createAdminClient();
  const { count } = await admin
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "super_admin");

  if ((count || 0) > 0) {
    return { ok: false as const, error: "An admin already exists." };
  }

  await admin.from("profiles").upsert({
    id: user.id,
    email: user.email,
    full_name: user.user_metadata?.full_name || user.email?.split("@")[0],
    role: "super_admin",
    must_change_password: false,
  });

  return { ok: true as const };
}
