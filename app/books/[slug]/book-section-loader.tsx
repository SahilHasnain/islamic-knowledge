"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { BookSection, BookSectionSummary } from "@/lib/books";
import FormattedText, { blockScriptClass, InlineText, ScriptAwareText } from "./formatted-text";

type Props = {
  slug: string;
  sections: BookSectionSummary[];
};

type SectionBlocks = BookSection["blocks"];
type SectionChunk = { blocks?: SectionBlocks };

const PREFETCH_AHEAD = 2;
const CONTINUATION_ROOT_MARGIN = "1600px 0px";

function sectionUrl(slug: string, file: string) {
  const encodedPath = file.split("/").map((part) => encodeURIComponent(part)).join("/");
  return `/book-data/${encodeURIComponent(slug)}/${encodedPath}`;
}

function chunkKey(index: number, chunkIndex: number) {
  return `${index}:${chunkIndex}`;
}

function fileForChunk(summary: BookSectionSummary, chunkIndex: number) {
  return chunkIndex === 0 ? summary.file : summary.continuationFiles?.[chunkIndex - 1];
}

const ChunkBlocks = memo(function ChunkBlocks({ blocks }: { blocks: SectionBlocks }) {
  return <>{(blocks ?? []).map((block, blockIndex) => block.text?.trim() ? (
    <div key={blockIndex} className={`reader-block ${block.blockType === "heading" ? "reader-block-heading" : ""}`}>
      {block.blockType === "heading" ? <h3 className={blockScriptClass(block.text)}>{block.runs?.length ? <InlineText runs={block.runs} /> : <ScriptAwareText text={block.text} />}</h3> : block.blockType === "quote" ? <blockquote className="reader-quote"><FormattedText text={block.text} runs={block.runs} /></blockquote> : <FormattedText text={block.text} runs={block.runs} items={block.items} listType={block.listType} />}
    </div>
  ) : null)}</>;
});

export default function BookSectionLoader({ slug, sections }: Props) {
  const [loadedChunks, setLoadedChunks] = useState<Record<string, SectionBlocks>>({});
  const [failedSections, setFailedSections] = useState<Record<number, boolean>>({});
  const [failedChunks, setFailedChunks] = useState<Record<string, boolean>>({});
  const rootRef = useRef<HTMLDivElement>(null);
  const loadedChunksRef = useRef<Record<string, SectionBlocks>>({});
  const prefetchedRef = useRef(new Map<string, SectionBlocks>());
  const fetchingRef = useRef(new Set<string>());
  const failedFetchRef = useRef(new Set<string>());

  const fetchChunk = useCallback(async (index: number, chunkIndex: number, retry = false): Promise<SectionBlocks | null> => {
    const summary = sections[index];
    const file = summary ? fileForChunk(summary, chunkIndex) : undefined;
    if (!file) return null;

    const key = chunkKey(index, chunkIndex);
    const cached = prefetchedRef.current.get(key);
    if (cached) return cached;
    if (!retry && (fetchingRef.current.has(key) || failedFetchRef.current.has(key))) return null;

    if (retry) failedFetchRef.current.delete(key);
    fetchingRef.current.add(key);
    try {
      const response = await fetch(sectionUrl(slug, file), { cache: "force-cache" });
      if (!response.ok) throw new Error(`Unable to load section chunk ${index + 1}`);
      const data = await response.json() as BookSection | SectionChunk;
      const blocks = data.blocks ?? [];
      prefetchedRef.current.set(key, blocks);
      failedFetchRef.current.delete(key);
      setFailedChunks((current) => {
        if (!current[key]) return current;
        const next = { ...current };
        delete next[key];
        return next;
      });
      if (chunkIndex === 0) {
        setFailedSections((current) => {
          if (!current[index]) return current;
          const next = { ...current };
          delete next[index];
          return next;
        });
      }
      return blocks;
    } catch {
      failedFetchRef.current.add(key);
      if (chunkIndex === 0) setFailedSections((current) => ({ ...current, [index]: true }));
      else setFailedChunks((current) => ({ ...current, [key]: true }));
      return null;
    } finally {
      fetchingRef.current.delete(key);
    }
  }, [sections, slug]);

  const commitChunk = useCallback((index: number, chunkIndex: number, blocks: SectionBlocks) => {
    const key = chunkKey(index, chunkIndex);
    if (loadedChunksRef.current[key]) return;
    loadedChunksRef.current[key] = blocks;
    setLoadedChunks((current) => ({ ...current, [key]: blocks }));
  }, []);

  const prefetchAhead = useCallback((index: number, fromChunkIndex: number) => {
    const summary = sections[index];
    if (!summary) return;
    const total = 1 + (summary.continuationFiles?.length ?? 0);
    for (let next = fromChunkIndex; next < Math.min(total, fromChunkIndex + PREFETCH_AHEAD); next += 1) {
      void fetchChunk(index, next);
    }
  }, [fetchChunk, sections]);

  const loadSectionStart = useCallback(async (index: number, retry = false) => {
    if (loadedChunksRef.current[chunkKey(index, 0)]) return;
    const blocks = await fetchChunk(index, 0, retry);
    if (!blocks) return;
    commitChunk(index, 0, blocks);
    prefetchAhead(index, 1);
  }, [commitChunk, fetchChunk, prefetchAhead]);

  const showNextChunk = useCallback(async (index: number, retry = false) => {
    const summary = sections[index];
    if (!summary) return;
    const total = 1 + (summary.continuationFiles?.length ?? 0);
    let next = 0;
    while (next < total && loadedChunksRef.current[chunkKey(index, next)]) next += 1;
    if (next >= total || (next > 0 && !loadedChunksRef.current[chunkKey(index, 0)])) return;

    const blocks = await fetchChunk(index, next, retry);
    if (!blocks) return;
    commitChunk(index, next, blocks);
    prefetchAhead(index, next + 1);
  }, [commitChunk, fetchChunk, prefetchAhead, sections]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSectionStart(0), 0);
    return () => window.clearTimeout(timer);
  }, [loadSectionStart]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.sectionIndex);
          void loadSectionStart(index);
        }
      }
    }, { rootMargin: "1200px 0px" });

    root.querySelectorAll("[data-section-index]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [loadSectionStart, sections.length]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const sentinels = root.querySelectorAll("[data-continue-section]");
    if (!sentinels.length) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.continueSection);
          void showNextChunk(index);
        }
      }
    }, { rootMargin: CONTINUATION_ROOT_MARGIN });

    sentinels.forEach((sentinel) => observer.observe(sentinel));
    return () => observer.disconnect();
  }, [loadedChunks, showNextChunk]);

  return (
    <div ref={rootRef}>
      {sections.map((summary, index) => {
        const chunkFiles = [summary.file, ...(summary.continuationFiles ?? [])];
        let loadedThrough = 0;
        while (loadedThrough < chunkFiles.length && loadedChunks[chunkKey(index, loadedThrough)] !== undefined) {
          loadedThrough += 1;
        }
        const nextChunkKey = loadedThrough < chunkFiles.length ? chunkKey(index, loadedThrough) : "";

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
            {loadedThrough === 0 ? (
              <div className="reader-section-loading" role="status">
                {failedSections[index] ? <><span>Unable to load this section.</span><button type="button" onClick={() => void loadSectionStart(index, true)}>Try again</button></> : "Loading section…"}
              </div>
            ) : (
              <>
                {chunkFiles.slice(0, loadedThrough).map((_, chunkIndex) => (
                  <ChunkBlocks key={chunkKey(index, chunkIndex)} blocks={loadedChunks[chunkKey(index, chunkIndex)]} />
                ))}
                {nextChunkKey ? (
                  <div className="reader-section-loading" data-continue-section={index} role="status">
                    {failedChunks[nextChunkKey] ? <><span>Unable to load more of this section.</span><button type="button" onClick={() => void showNextChunk(index, true)}>Try again</button></> : "Loading more…"}
                  </div>
                ) : null}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
