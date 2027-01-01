"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { Loader2 } from "lucide-react";
import ImageUpload from "@/components/admin/ImageUpload";
import TranslationFields from "@/components/admin/TranslationFields";
import FileUpload from "@/components/admin/FileUpload";

type SkillFormData = {
  id?: string;
  name: string;
  category: string;
  icon: string;
  pdf_url: string;
  is_core: boolean;
  sort_order: number;
  translations?: { bn?: Record<string, string> };
};

export default function SkillForm({
  initialData,
}: {
  initialData?: SkillFormData;
}) {
  const router = useRouter();
  const isEditMode = Boolean(initialData?.id);

  const [form, setForm] = useState<SkillFormData>({
    name: initialData?.name ?? "",
    category: initialData?.category ?? "",
    icon: initialData?.icon ?? "",
    pdf_url: initialData?.pdf_url ?? "",
    is_core: initialData?.is_core ?? false,
    sort_order: initialData?.sort_order ?? 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [translations, setTranslations] = useState<Record<string, string>>(initialData?.translations?.bn ?? {});

  function updateField<K extends keyof SkillFormData>(
    key: K,
    value: SkillFormData[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();

    if (isEditMode && initialData?.id) {
      const { error: updateError } = await supabase
        .from("skills")
        .update({ ...form, translations: { ...initialData?.translations, bn: translations } })
        .eq("id", initialData.id);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: insertError } = await supabase
        .from("skills")
        .insert({ ...form, translations: { bn: translations } });

      if (insertError) {
        setError(insertError.message);
        setLoading(false);
        return;
      }
    }

    router.push("/admin/skills");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Name" required>
          <input
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            required
            className="input"
          />
        </Field>
        <Field label="Category" required>
          <input
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
            required
            placeholder="e.g. Languages"
            className="input"
          />
        </Field>
      </div>

      <Field label="Logo (optional, PNG or SVG)">
        <ImageUpload
          folder="skills"
          value={form.icon}
          onChange={(url) => updateField("icon", url)}
        />
      </Field>
      <Field label="Skill Document / PDF (optional)">
        <FileUpload
          folder="skills"
          accept="application/pdf,.pdf"
          value={form.pdf_url}
          onChange={(url) => updateField("pdf_url", url)}
        />
      </Field>

      <label className="flex items-center gap-2 text-sm text-neutral-700">
        <input
          type="checkbox"
          checked={form.is_core}
          onChange={(e) => updateField("is_core", e.target.checked)}
          className="w-4 h-4"
        />
        Core skill (shows in the Core Stack row)
      </label>

      <Field label="Display Order (small number shows first)">
        <input
          type="number"
          value={form.sort_order}
          onChange={(e) => updateField("sort_order", Number(e.target.value))}
          className="input"
        />
      </Field>

      <TranslationFields
        fields={[
          { key: "name", label: "Name" },
          { key: "category", label: "Category" },
        ]}
        value={translations}
        onChange={setTranslations}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="flex items-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-neutral-700 disabled:opacity-50 transition"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {isEditMode ? "Update Skill" : "Create Skill"}
      </button>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-700 mb-1">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}