"use client";

type TranslationField = {
  key: string;
  label: string;
  multiline?: boolean;
};

export default function TranslationFields({
  fields,
  value,
  onChange,
}: {
  fields: TranslationField[];
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
}) {
  return (
    <fieldset className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
      <legend className="px-2 text-sm font-semibold text-emerald-900">Bengali translations (optional)</legend>
      <p className="text-xs leading-5 text-neutral-600">
        Add Bengali text for the public website. If a translation is blank, visitors will see the English text.
      </p>
      {fields.map((field) => (
        <label key={field.key} className="block text-sm font-medium text-neutral-700">
          Bengali — {field.label}
          {field.multiline ? (
            <textarea
              value={value[field.key] ?? ""}
              onChange={(event) => onChange({ ...value, [field.key]: event.target.value })}
              rows={4}
              className="input mt-1"
            />
          ) : (
            <input
              value={value[field.key] ?? ""}
              onChange={(event) => onChange({ ...value, [field.key]: event.target.value })}
              className="input mt-1"
            />
          )}
        </label>
      ))}
    </fieldset>
  );
}
