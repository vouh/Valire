import { createClient } from "@/lib/supabase/server";

export type Company = {
  id: string;
  name: string;
  slug: string | null;
  tagline: string | null;
  website: string | null;
  image_url: string | null;
  status: string;
  sort_order: number;
};

export async function getCompanies(options?: {
  status?: "active" | "coming_soon" | "archived" | "all";
}) {
  const status = options?.status ?? "all";
  const supabase = await createClient();
  let query = supabase
    .from("companies")
    .select("id, name, slug, tagline, website, image_url, status, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (status !== "all") {
    query = query.eq("status", status);
  } else {
    query = query.neq("status", "archived");
  }

  const { data, error } = await query;
  if (error) {
    console.error("getCompanies:", error.message);
    return [] as Company[];
  }
  return (data || []) as Company[];
}

export function companyLinkLabel(website: string | null) {
  if (!website) return null;
  return website.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

export function isRemoteImage(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}
