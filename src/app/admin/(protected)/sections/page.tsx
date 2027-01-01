"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import FileUpload from "@/components/admin/FileUpload";
import ImageUpload from "@/components/admin/ImageUpload";
import { createClient } from "@/lib/supabase-browser";
import {
  SECTION_BLOCK_TYPES,
  SECTION_CONTENT_SOURCES,
  getPortfolioSections,
  isSafeContentUrl,
  type PortfolioSubSection,
  type PortfolioSection,
  type SectionBlockType,
  type SectionContentBlock,
} from "@/lib/portfolio-sections";

type SettingsRow = {
  content_options?: Record<string, unknown> | null;
};

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const destination = index + direction;
  if (destination < 0 || destination >= items.length) return items;
  const next = [...items];
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

function createBlock(type: SectionBlockType): SectionContentBlock {
  const showCard = type === "gallery" || type === "pdf" || type === "records";
  return {
    id: `block-${crypto.randomUUID()}`,
    type,
    title: "",
    text: "",
    images: [],
    url: "",
    linkLabel: "",
    source: "projects",
    limit: 6,
    showCard,
    showBackground: showCard,
  };
}

export default function SectionsPage() {
  const [sections, setSections] = useState<PortfolioSection[]>([]);
  const [contentOptions, setContentOptions] = useState<Record<string, unknown>>({});
  const [blockTypes, setBlockTypes] = useState<Record<string, SectionBlockType>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    createClient()
      .from("settings")
      .select("content_options")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setLoadFailed(true);
          setMessage(`Could not load section settings: ${error.message}`);
        } else {
          const options = (data as SettingsRow | null)?.content_options;
          const savedOptions = options && typeof options === "object" ? options : {};
          setContentOptions(savedOptions);
          setSections(getPortfolioSections(savedOptions.sections));
        }
        setLoading(false);
      });
  }, []);

  function updateSection(id: string, update: Partial<PortfolioSection>) {
    setSections((current) =>
      current.map((section) => section.id === id ? { ...section, ...update } : section)
    );
  }

  function updateName(section: PortfolioSection, name: string) {
    updateSection(section.id, { name, heading: name });
  }

  function updateSubSection(sectionId: string, subSectionId: string, update: Partial<PortfolioSubSection>) {
    setSections((current) => current.map((section) => section.id !== sectionId ? section : {
      ...section,
      subSections: section.subSections.map((subSection) =>
        subSection.id === subSectionId ? { ...subSection, ...update } : subSection
      ),
    }));
  }

  function updateBlock(sectionId: string, subSectionId: string, blockId: string, update: Partial<SectionContentBlock> | ((block: SectionContentBlock) => Partial<SectionContentBlock>)) {
    setSections((current) => current.map((section) => section.id !== sectionId ? section : {
      ...section,
      subSections: section.subSections.map((subSection) => subSection.id !== subSectionId ? subSection : {
        ...subSection,
        blocks: subSection.blocks.map((block) => block.id === blockId
          ? { ...block, ...(typeof update === "function" ? update(block) : update) }
          : block
        ),
      }),
    }));
  }

  function addSubSection(sectionId: string) {
    const subSection: PortfolioSubSection = {
      id: `sub-${crypto.randomUUID()}`,
      title: "New sub-section",
      enabled: true,
      blocks: [],
    };
    setSections((current) => current.map((section) => section.id === sectionId
      ? { ...section, subSections: [...section.subSections, subSection] }
      : section
    ));
    setBlockTypes((current) => ({ ...current, [subSection.id]: "text" }));
  }

  function removeSubSection(section: PortfolioSection, subSection: PortfolioSubSection) {
    if (!window.confirm(`Delete the "${subSection.title}" sub-section and its content?`)) return;
    updateSection(section.id, {
      subSections: section.subSections.filter((item) => item.id !== subSection.id),
    });
  }

  function addBlock(sectionId: string, subSectionId: string) {
    const block = createBlock(blockTypes[subSectionId] ?? "text");
    setSections((current) => current.map((section) => section.id !== sectionId ? section : {
      ...section,
      subSections: section.subSections.map((subSection) => subSection.id === subSectionId
        ? { ...subSection, blocks: [...subSection.blocks, block] }
        : subSection
      ),
    }));
  }

  function removeBlock(sectionId: string, subSection: PortfolioSubSection, block: SectionContentBlock) {
    if (!window.confirm(`Delete the "${block.title || block.type}" content block?`)) return;
    updateSubSection(sectionId, subSection.id, {
      blocks: subSection.blocks.filter((item) => item.id !== block.id),
    });
  }

  function addSection() {
    const id = `custom-${crypto.randomUUID()}`;
    setSections((current) => getPortfolioSections([
      ...current,
      { id, name: "New section", heading: "New section", enabled: true, custom: true, body: "", subSections: [] },
    ]));
  }

  function deleteSection(section: PortfolioSection) {
    if (!section.custom) {
      updateSection(section.id, { enabled: false });
      return;
    }
    if (!window.confirm(`Delete the "${section.name}" section?`)) return;
    setSections((current) => current.filter((item) => item.id !== section.id));
  }

  async function save() {
    if (sections.some((section) => !section.name.trim())) {
      setMessage("Every section needs a name before saving.");
      return;
    }
    const subSectionWithoutTitle = sections.some((section) =>
      section.subSections.some((subSection) => !subSection.title.trim())
    );
    if (subSectionWithoutTitle) {
      setMessage("Every sub-section needs a title before saving.");
      return;
    }
    const invalidBlock = sections.some((section) => section.subSections.some((subSection) =>
      subSection.blocks.some((block) => {
        if (block.type === "text") return !block.text.trim();
        if (block.type === "gallery") return !block.images.some((image) => isSafeContentUrl(image));
        if (block.type === "pdf" || block.type === "link") return !isSafeContentUrl(block.url);
        return false;
      })
    ));
    if (invalidBlock) {
      setMessage("Complete each text, image gallery, document, or link block with valid content before saving.");
      return;
    }
    const unsafeBlockUrl = sections.some((section) => section.subSections.some((subSection) =>
      subSection.blocks.some((block) => {
        if (block.type === "gallery") return block.images.some((image) => image.trim() && !isSafeContentUrl(image));
        return (block.type === "pdf" || block.type === "link") && !isSafeContentUrl(block.url);
      })
    ));
    if (unsafeBlockUrl) {
      setMessage("Use an HTTP(S) URL or a path on this site for each image, document, or link.");
      return;
    }
    setSaving(true);
    setMessage("");
    const { error } = await createClient()
      .from("settings")
      .upsert({ id: 1, content_options: { ...contentOptions, sections } });
    if (error) {
      setMessage(`Could not save sections: ${error.message}`);
    } else {
      setContentOptions((current) => ({ ...current, sections }));
      setMessage("Sections saved. Refresh the portfolio to see the changes.");
    }
    setSaving(false);
  }

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-5 py-8 text-neutral-900 md:px-8 md:py-10">
      <header className="rounded-3xl bg-neutral-950 p-6 text-white md:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">Portfolio content</p>
        <h1 className="mt-2 font-heading text-3xl font-bold md:text-4xl">Manage sections</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">
          Rename sections, add sub-sections and reusable content blocks, or hide built-in sections. Choose card and background styling separately for every block.
        </p>
      </header>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={addSection} disabled={loading || loadFailed} className="inline-flex items-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 disabled:opacity-50">
          <Plus className="h-4 w-4" /> Add section
        </button>
        <button type="button" onClick={save} disabled={loading || saving || loadFailed} className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
        </button>
      </div>

      {message && <p role="status" className="rounded-xl border border-neutral-200 bg-white p-4 text-sm">{message}</p>}
      {loading ? (
        <p className="rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-500">Loading section settings…</p>
      ) : (
        <div className="space-y-4">
          {sections.map((section) => (
            <section key={section.id} className={`rounded-2xl border bg-white p-5 ${section.enabled ? "border-neutral-200" : "border-dashed border-neutral-300 opacity-75"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{section.custom ? "Custom section" : section.name}</h2>
                  <p className="mt-1 text-xs text-neutral-500">{section.custom ? "Your own text section" : `Built-in section · ${section.id}`}</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-sm font-medium">
                    <input type="checkbox" checked={section.enabled} onChange={(event) => updateSection(section.id, { enabled: event.target.checked })} />
                    Show on site
                  </label>
                  <button type="button" onClick={() => deleteSection(section)} aria-label={section.custom ? `Delete ${section.name}` : `Hide ${section.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <label className="mt-4 block space-y-1.5 text-sm font-medium">
                Section name
                <input className="input" value={section.name} maxLength={80} onChange={(event) => updateName(section, event.target.value)} />
              </label>
              {section.custom && (
                <label className="mt-4 block space-y-1.5 text-sm font-medium">
                  Section text
                  <textarea className="input min-h-32 resize-y" value={section.body} maxLength={10000} onChange={(event) => updateSection(section.id, { body: event.target.value })} placeholder="Write the content that visitors will see in this section." />
                </label>
              )}

              <div className="mt-6 border-t border-neutral-200 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">Sub-sections</h3>
                    <p className="mt-1 text-xs text-neutral-500">Add content blocks and control their card and background appearance independently.</p>
                  </div>
                  <button type="button" onClick={() => addSubSection(section.id)} className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold hover:bg-neutral-50">
                    <Plus className="h-4 w-4" /> Add sub-section
                  </button>
                </div>

                {section.subSections.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">No sub-sections yet.</p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {section.subSections.map((subSection, subIndex) => (
                      <div key={subSection.id} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="min-w-[220px] flex-1 space-y-1.5 text-sm font-medium">
                            Sub-section title
                            <input className="input" value={subSection.title} maxLength={120} onChange={(event) => updateSubSection(section.id, subSection.id, { title: event.target.value })} />
                          </label>
                          <label className="flex items-center gap-2 px-2 text-sm font-medium">
                            <input type="checkbox" checked={subSection.enabled} onChange={(event) => updateSubSection(section.id, subSection.id, { enabled: event.target.checked })} />
                            Show
                          </label>
                          <button type="button" disabled={subIndex === 0} onClick={() => updateSection(section.id, { subSections: moveItem(section.subSections, subIndex, -1) })} aria-label={`Move ${subSection.title} up`} className="rounded-lg p-2 text-neutral-600 hover:bg-white disabled:opacity-30">
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button type="button" disabled={subIndex === section.subSections.length - 1} onClick={() => updateSection(section.id, { subSections: moveItem(section.subSections, subIndex, 1) })} aria-label={`Move ${subSection.title} down`} className="rounded-lg p-2 text-neutral-600 hover:bg-white disabled:opacity-30">
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => removeSubSection(section, subSection)} aria-label={`Delete ${subSection.title}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-4 space-y-3">
                          {subSection.blocks.map((block, blockIndex) => {
                            const blockLabel = SECTION_BLOCK_TYPES.find((item) => item.id === block.type)?.label ?? "Content";
                            return (
                              <article key={block.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="text-sm font-bold">{blockLabel}</h4>
                                  <div className="flex items-center gap-1">
                                    <button type="button" disabled={blockIndex === 0} onClick={() => updateSubSection(section.id, subSection.id, { blocks: moveItem(subSection.blocks, blockIndex, -1) })} aria-label={`Move ${blockLabel} up`} className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30">
                                      <ArrowUp className="h-4 w-4" />
                                    </button>
                                    <button type="button" disabled={blockIndex === subSection.blocks.length - 1} onClick={() => updateSubSection(section.id, subSection.id, { blocks: moveItem(subSection.blocks, blockIndex, 1) })} aria-label={`Move ${blockLabel} down`} className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 disabled:opacity-30">
                                      <ArrowDown className="h-4 w-4" />
                                    </button>
                                    <button type="button" onClick={() => removeBlock(section.id, subSection, block)} aria-label={`Delete ${blockLabel}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50">
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>

                                <label className="mb-3 block space-y-1.5 text-sm font-medium">
                                  Block title <span className="font-normal text-neutral-500">(optional)</span>
                                  <input className="input" value={block.title} maxLength={120} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { title: event.target.value })} />
                                </label>

                                {block.type === "text" && (
                                  <label className="block space-y-1.5 text-sm font-medium">
                                    Text
                                    <textarea className="input min-h-28 resize-y" value={block.text} maxLength={10000} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { text: event.target.value })} placeholder="Write the text visitors will see." />
                                  </label>
                                )}

                                {block.type === "gallery" && (
                                  <div className="space-y-3">
                                    <p className="text-sm font-medium">Gallery images</p>
                                    {block.images.map((image, imageIndex) => (
                                      <div key={`${block.id}-image-${imageIndex}`} className="flex flex-wrap items-end gap-3 rounded-lg bg-neutral-50 p-3">
                                        <div>
                                          <p className="mb-2 text-xs text-neutral-500">Image {imageIndex + 1}</p>
                                          <ImageUpload
                                            folder="section-galleries"
                                            value={image}
                                            onChange={(url) => updateBlock(section.id, subSection.id, block.id, (currentBlock) => ({
                                              images: currentBlock.images.map((item, index) => index === imageIndex ? url : item),
                                            }))}
                                          />
                                        </div>
                                        <button type="button" onClick={() => updateBlock(section.id, subSection.id, block.id, { images: block.images.filter((_, index) => index !== imageIndex) })} className="mb-1 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                                          Remove image
                                        </button>
                                      </div>
                                    ))}
                                    <button type="button" disabled={block.images.length >= 20} onClick={() => updateBlock(section.id, subSection.id, block.id, { images: [...block.images, ""] })} className="rounded-lg border border-dashed border-neutral-300 px-3 py-2 text-sm font-semibold hover:bg-neutral-50 disabled:opacity-40">
                                      <Plus className="mr-1 inline h-4 w-4" /> Add image
                                    </button>
                                  </div>
                                )}

                                {block.type === "pdf" && (
                                  <div className="space-y-2 text-sm font-medium">
                                    <p>PDF or document</p>
                                    <FileUpload
                                      folder="section-documents"
                                      accept="application/pdf,.pdf"
                                      value={block.url}
                                      onChange={(url) => updateBlock(section.id, subSection.id, block.id, { url })}
                                    />
                                  </div>
                                )}

                                {block.type === "link" && (
                                  <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="space-y-1.5 text-sm font-medium">
                                      Button text
                                      <input className="input" value={block.linkLabel} maxLength={100} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { linkLabel: event.target.value })} placeholder="Open link" />
                                    </label>
                                    <label className="space-y-1.5 text-sm font-medium">
                                      Link URL
                                      <input className="input" type="url" value={block.url} maxLength={2048} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { url: event.target.value })} placeholder="https://example.com" />
                                    </label>
                                  </div>
                                )}

                                {block.type === "records" && (
                                  <div className="grid gap-3 sm:grid-cols-2">
                                    <label className="space-y-1.5 text-sm font-medium">
                                      Content to display
                                      <select className="input" value={block.source} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { source: event.target.value as SectionContentBlock["source"] })}>
                                        {SECTION_CONTENT_SOURCES.map((source) => <option key={source.id} value={source.id}>{source.label}</option>)}
                                      </select>
                                    </label>
                                    <label className="space-y-1.5 text-sm font-medium">
                                      Maximum items
                                      <input className="input" type="number" min={1} max={24} value={block.limit} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { limit: Math.max(1, Math.min(24, Number(event.target.value) || 1)) })} />
                                    </label>
                                  </div>
                                )}

                                <fieldset className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-neutral-100 pt-3">
                                  <legend className="sr-only">Block appearance</legend>
                                  <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={block.showCard} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { showCard: event.target.checked })} />
                                    Use card
                                  </label>
                                  <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={block.showBackground} onChange={(event) => updateBlock(section.id, subSection.id, block.id, { showBackground: event.target.checked })} />
                                    Use background
                                  </label>
                                </fieldset>
                              </article>
                            );
                          })}

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              className="input max-w-xs"
                              aria-label={`Choose a block type for ${subSection.title}`}
                              value={blockTypes[subSection.id] ?? "text"}
                              onChange={(event) => setBlockTypes((current) => ({ ...current, [subSection.id]: event.target.value as SectionBlockType }))}
                            >
                              {SECTION_BLOCK_TYPES.map((type) => <option key={type.id} value={type.id}>{type.label}</option>)}
                            </select>
                            <button type="button" onClick={() => addBlock(section.id, subSection.id)} className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3 py-2 text-sm font-semibold text-white hover:bg-neutral-700">
                              <Plus className="h-4 w-4" /> Add content block
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {!section.enabled && !section.custom && (
                <button type="button" onClick={() => updateSection(section.id, { enabled: true })} className="mt-3 text-sm font-semibold text-teal-700 hover:underline">
                  Restore section
                </button>
              )}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
