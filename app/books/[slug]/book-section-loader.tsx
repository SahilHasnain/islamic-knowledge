"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BookSection, BookSectionSummary } from "@/lib/books";
import FormattedText, { blockScriptClass, InlineText, ScriptAwareText } from "./formatted-text";

type Props = {
  slug: string;
  sections: BookSectionSummary[];
};

function sectionUrl(slug: string, file: string) {
  const encodedPath = file.split("/").map((part) => encodeURIComponent(part)).join("/");
  return `/book-data/${encodeURIComponent(slug)}/${encodedPath}`;
}

export default function BookSectionLoader({ slug, sections }: Props) {
  const [loadedSections, setLoadedSections] = useState<Record<number, BookSection>>({});
  const [failedSections, setFailedSections] = useState<Record<number, boolean>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef<Record<number, BookSection>>({});
  const loadingRef = useRef(new Set<number>());

  const loadSection = useCallback(async (index: number) => {
    if (loadedRef.current[index] || loadingRef.current.has(index)) return;
    const summary = sections[index];
    if (!summary) return;

    loadingRef.current.add(index);
    try {
      const response = await fetch(sectionUrl(slug, summary.file), { cache: "force-cache" });
      if (!response.ok) throw new Error(`Unable to load section ${index + 1}`);
      const section = await response.json() as BookSection;
      loadedRef.current[index] = section;
      setLoadedSections((current) => ({ ...current, [index]: section }));
      setFailedSections((current) => {
        const next = { ...current };
        delete next[index];
        return next;
      });
    } catch {
      setFailedSections((current) => ({ ...current, [index]: true }));
    } finally {
      loadingRef.current.delete(index);
    }
  }, [sections, slug]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSection(0), 0);
    return () => window.clearTimeout(timer);
  }, [loadSection]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.sectionIndex);
          void loadSection(index);
        }
      }
    }, { rootMargin: "1200px 0px" });

    root.querySelectorAll("[data-section-index]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [loadSection, sections.length]);

  return (
    <div ref={rootRef}>
      {sections.map((summary, index) => {
        const section = loadedSections[index];
        return (
          <section
            id={`section-${index + 1}`}
            className="reader-section"
            data-section-index={index}
            key={`${summary.slug ?? summary.sectionNo}-${index}`}>
            <div className="reader-section-heading">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h2 className={blockScriptClass(summary.title ?? "")}>{summary.titleRuns?.length ? <InlineText runs={summary.titleRuns} /> : summary.title ? <ScriptAwareText text={summary.title} /> : `Section ${index + 1}`}</h2>
            </div>
            {section ? (section.blocks ?? []).map((block, blockIndex) => block.text?.trim() ? (
              <div key={blockIndex} className={`reader-block ${block.blockType === "heading" ? "reader-block-heading" : ""}`}>
                {block.blockType === "heading" ? <h3 className={blockScriptClass(block.text)}>{block.runs?.length ? <InlineText runs={block.runs} /> : <ScriptAwareText text={block.text} />}</h3> : block.blockType === "quote" ? <blockquote className="reader-quote"><FormattedText text={block.text} runs={block.runs} /></blockquote> : <FormattedText text={block.text} runs={block.runs} items={block.items} listType={block.listType} />}
              </div>
            ) : null) : (
              <div className="reader-section-loading" role="status">
                {failedSections[index] ? <><span>Unable to load this section.</span><button type="button" onClick={() => void loadSection(index)}>Try again</button></> : "Loading section…"}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
