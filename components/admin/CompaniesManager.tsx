"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createCompanyAction,
  deleteCompanyAction,
  updateCompanyAction,
} from "@/app/admin/actions";

export type AdminCompany = {
  id: string;
  name: string;
  slug: string | null;
  tagline: string | null;
  website: string | null;
  image_url: string | null;
  status: string;
};

type Mode = "closed" | "create" | "edit";

const EMPTY = {
  name: "",
  tagline: "",
  website: "",
  status: "active",
};

function isRemoteSrc(src: string) {
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("blob:");
}

export function CompaniesManager({ companies }: { companies: AdminCompany[] }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [mode, setMode] = useState<Mode>("closed");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [existingImage, setExistingImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const active = useMemo(
    () => companies.find((c) => c.id === activeId) || null,
    [companies, activeId],
  );

  useEffect(() => {
    if (mode === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mode]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function resetImageState() {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    setExistingImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function openCreate() {
    setActiveId(null);
    setForm(EMPTY);
    resetImageState();
    setError(null);
    setOk(null);
    setMode("create");
  }

  function openEdit(company: AdminCompany) {
    setActiveId(company.id);
    setForm({
      name: company.name || "",
      tagline: company.tagline || "",
      website: company.website || "",
      status: company.status || "active",
    });
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl(null);
    setExistingImage(company.image_url || null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setError(null);
    setOk(null);
    setMode("edit");
  }

  function closeModal() {
    setMode("closed");
    setActiveId(null);
    setError(null);
    setOk(null);
    resetImageState();
  }

  function onChange<K extends keyof typeof EMPTY>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function onPickImage(file: File | null) {
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setImageFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Use a JPG, PNG, or WebP image up to 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setError(null);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setOk(null);

    if (mode === "create" && !imageFile) {
      setError("Choose a company image from your device.");
      return;
    }

    const fd = new FormData();
    fd.set("name", form.name.trim());
    fd.set("tagline", form.tagline.trim());
    fd.set("website", form.website.trim());
    fd.set("status", form.status);
    if (mode === "edit" && activeId) fd.set("id", activeId);
    if (imageFile) fd.set("image", imageFile);

    startTransition(async () => {
      const result =
        mode === "edit" ? await updateCompanyAction(fd) : await createCompanyAction(fd);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOk(mode === "edit" ? "Company updated." : "Company added.");
      router.refresh();
      if (mode === "create") {
        closeModal();
      } else if (imageFile && previewUrl) {
        setExistingImage(previewUrl);
        setImageFile(null);
      }
    });
  }

  function onDelete(company?: AdminCompany) {
    const target = company || active;
    if (!target) return;
    if (!confirm(`Delete ${target.name}? This cannot be undone.`)) return;
    const fd = new FormData();
    fd.set("id", target.id);
    startTransition(async () => {
      const result = await deleteCompanyAction(fd);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (activeId === target.id) closeModal();
      router.refresh();
    });
  }

  const preview = previewUrl || existingImage;

  return (
    <div className="companies-manager">
      <div className="companies-toolbar">
        <p className="admin-soft text-sm">
          Edit or delete any company. Add new ones with an image from your device, title, description, and link.
        </p>
        <button type="button" className="btn-solid companies-add-btn" onClick={openCreate}>
          Add company
        </button>
      </div>

      {error && mode === "closed" ? (
        <p className="mb-4 text-sm" style={{ color: "#b91c1c" }}>
          {error}
        </p>
      ) : null}

      {companies.length === 0 ? (
        <div className="companies-empty feature-card">
          <p className="font-display text-2xl">No companies yet</p>
          <p className="admin-soft mt-2 text-sm">Add your first Valire Group company.</p>
          <button type="button" className="btn-solid mt-6" onClick={openCreate}>
            Add company
          </button>
        </div>
      ) : (
        <div className="companies-grid">
          {companies.map((company) => (
            <article key={company.id} className="company-card">
              <button type="button" className="company-card-main" onClick={() => openEdit(company)}>
                <div className="company-card-media">
                  {company.image_url ? (
                    <Image
                      src={company.image_url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="(max-width:768px) 100vw, 33vw"
                      unoptimized={isRemoteSrc(company.image_url)}
                    />
                  ) : (
                    <div className="company-card-placeholder">No image</div>
                  )}
                </div>
                <div className="company-card-body">
                  <p className="section-label">{company.status.replace("_", " ")}</p>
                  <h2 className="font-display mt-1 text-xl sm:text-2xl">{company.name}</h2>
                  <p className="company-card-desc">{company.tagline || "No description"}</p>
                  {company.website ? (
                    <p className="company-card-link">{company.website.replace(/^https?:\/\//, "")}</p>
                  ) : null}
                </div>
              </button>
              <div className="company-card-actions">
                <button type="button" className="company-action-edit" onClick={() => openEdit(company)} disabled={pending}>
                  Edit
                </button>
                <button
                  type="button"
                  className="company-action-delete"
                  onClick={() => onDelete(company)}
                  disabled={pending}
                >
                  {pending ? "…" : "Delete"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {mode !== "closed" ? (
        <div className="admin-modal-root" role="presentation">
          <button type="button" className="admin-modal-backdrop" aria-label="Close" onClick={closeModal} />
          <div
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="company-modal-title"
          >
            <div className="admin-modal-head">
              <div>
                <p className="section-label">{mode === "create" ? "New" : "Edit"}</p>
                <h2 id="company-modal-title" className="font-display mt-1 text-2xl sm:text-3xl">
                  {mode === "create" ? "Add company" : active?.name || "Company"}
                </h2>
              </div>
              <button type="button" className="admin-modal-close" onClick={closeModal} aria-label="Close">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <form onSubmit={onSubmit} className="admin-modal-body">
              <button
                type="button"
                className="company-modal-preview company-modal-preview-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                {preview ? (
                  <Image
                    src={preview}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="400px"
                    unoptimized={isRemoteSrc(preview)}
                  />
                ) : (
                  <div className="company-card-placeholder">Tap to add image</div>
                )}
                <span className="company-image-overlay">
                  {preview ? "Change image" : "Choose from device"}
                </span>
              </button>

              <input
                ref={fileInputRef}
                id="company-image"
                className="sr-only"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => onPickImage(e.target.files?.[0] || null)}
              />

              <div className="admin-modal-fields">
                <div>
                  <label className="section-label" htmlFor="company-title">
                    Title
                  </label>
                  <input
                    id="company-title"
                    className="form-field mt-2"
                    value={form.name}
                    onChange={(e) => onChange("name", e.target.value)}
                    placeholder="Company name"
                    required
                  />
                </div>

                <div>
                  <label className="section-label" htmlFor="company-description">
                    Description
                  </label>
                  <textarea
                    id="company-description"
                    className="form-field mt-2"
                    value={form.tagline}
                    onChange={(e) => onChange("tagline", e.target.value)}
                    placeholder="Short description"
                    rows={3}
                  />
                </div>

                <div>
                  <label className="section-label" htmlFor="company-link">
                    Link
                  </label>
                  <input
                    id="company-link"
                    className="form-field mt-2"
                    type="text"
                    value={form.website}
                    onChange={(e) => onChange("website", e.target.value)}
                    placeholder="https://"
                  />
                </div>

                <div>
                  <label className="section-label" htmlFor="company-image-btn">
                    Image
                  </label>
                  <button
                    id="company-image-btn"
                    type="button"
                    className="company-file-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {imageFile ? imageFile.name : mode === "create" ? "Choose from device" : "Replace from device"}
                  </button>
                  <p className="admin-soft mt-2 text-xs">JPG, PNG, or WebP · max 5 MB</p>
                </div>

                <div>
                  <label className="section-label" htmlFor="company-status">
                    Status
                  </label>
                  <select
                    id="company-status"
                    className="form-field mt-2"
                    value={form.status}
                    onChange={(e) => onChange("status", e.target.value)}
                  >
                    <option value="active">Active</option>
                    <option value="coming_soon">Coming soon</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                {error ? (
                  <p className="text-sm" style={{ color: "#b91c1c" }}>
                    {error}
                  </p>
                ) : null}
                {ok ? (
                  <p className="text-sm" style={{ color: "var(--gold)" }}>
                    {ok}
                  </p>
                ) : null}
              </div>

              <div className="admin-modal-actions">
                {mode === "edit" ? (
                  <button
                    type="button"
                    className="admin-modal-danger"
                    onClick={() => onDelete()}
                    disabled={pending}
                  >
                    {pending ? "Working…" : "Delete company"}
                  </button>
                ) : (
                  <span />
                )}
                <div className="admin-modal-actions-right">
                  <button type="button" className="btn-ghost" onClick={closeModal} disabled={pending}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-solid" disabled={pending}>
                    {pending ? "Saving…" : mode === "edit" ? "Save changes" : "Add company"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
