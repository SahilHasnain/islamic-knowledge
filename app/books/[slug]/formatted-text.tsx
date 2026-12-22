import type { ReactNode } from "react";
import type { BookListItem, TextRun } from "@/lib/books";

type InlineTextProps = { runs: TextRun[] };
type Props = {
  text: string;
  runs?: TextRun[];
  items?: BookListItem[];
  listType?: "ordered" | "unordered";
};

const arabicCharacters = /[\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff]/;
const urduCharacters = /[ٹڈڑںھےہژچپگک]/;
const devanagariCharacters = /[\u0900-\u097f]/;

export function scriptClass(text: string): "urdu-script" | "arabic-script" | "hindi-script" | undefined {
  if (devanagariCharacters.test(text)) return "hindi-script";
  if (urduCharacters.test(text)) return "urdu-script";
  if (arabicCharacters.test(text)) return "arabic-script";
  return undefined;
}

export function blockScriptClass(text: string): "urdu-script" | "arabic-script" | "hindi-script" | undefined {
  if (/[A-Za-z]/.test(text)) return undefined;
  return scriptClass(text);
}

function safeHref(href: string): string | undefined {
  const value = href.trim();
  if (/^(https?:|mailto:|\/|#)/i.test(value) && !/^\/\//.test(value)) return value;
  return undefined;
}

function RunText({ text }: { text: string }) {
  const lines = text.split("\n");
  if (lines.length === 1) return <>{lines[0]}</>;
  return <>{lines.map((line, index) => <span key={index}>{index > 0 && <br />}{line}</span>)}</>;
}

export function ScriptAwareText({ text }: { text: string }) {
  const pureScript = blockScriptClass(text);
  if (pureScript) return <span className={pureScript}><RunText text={text} /></span>;

  const parts = text.split(/([\u0600-\u06ff\ufb50-\ufdff\ufe70-\ufeff\u0900-\u097f]+)/g);
  return <>{parts.map((part, index) => {
    const className = scriptClass(part);
    return className ? <span className={className} key={index}><RunText text={part} /></span> : <RunText key={index} text={part} />;
  })}</>;
}

export function InlineText({ runs }: InlineTextProps) {
  return <>{runs.map((run, index) => {
    let content: ReactNode = <ScriptAwareText text={run.text} />;
    for (const mark of run.marks ?? []) {
      switch (mark) {
        case "bold": content = <strong>{content}</strong>; break;
        case "italic": content = <em>{content}</em>; break;
        case "code": content = <code>{content}</code>; break;
        case "superscript": content = <sup>{content}</sup>; break;
        case "subscript": content = <sub>{content}</sub>; break;
      }
    }
    const href = run.href ? safeHref(run.href) : undefined;
    if (href) content = <a href={href} rel={/^https?:/i.test(href) ? "noreferrer" : undefined}>{content}</a>;
    return <span key={index}>{content}</span>;
  })}</>;
}

const listMarker = /^(?:•|[-–] )\s*|^\(\d+\)\s*|^\d+[.)]\s*/;

function looksLikeVerse(lines: string[]) {
  return lines.length >= 2 && lines.length <= 8 &&
    lines.every((line) => line.length > 0 && line.length <= 58 && !/[.!?؛:]$/.test(line));
}

export default function FormattedText({ text, runs, items, listType }: Props) {
  if (items?.length) {
    const List = listType === "ordered" ? "ol" : "ul";
    const listScript = blockScriptClass(items.map((item) => item.text).join(" "));
    return <List className={`reader-list ${listScript ?? ""}`.trim()}>{items.map((item, index) => (
      <li key={index}>{item.runs?.length ? <InlineText runs={item.runs} /> : <ScriptAwareText text={item.text} />}</li>
    ))}</List>;
  }

  if (runs?.length) {
    const content = runs.map((run) => run.text).join("");
    const lines = content.split("\n");
    const isVerse = looksLikeVerse(lines);
    const isCitation = /\([^\n()]{2,100}\)$/.test(content) && content.length < 130;
    return <div className="formatted-text"><p className={`${isVerse ? "reader-verse" : ""} ${isCitation ? "reader-citation" : ""} ${blockScriptClass(content) ?? ""}`.trim()}><InlineText runs={runs} /></p></div>;
  }

  // Backward-compatible rendering for the original plain-text book JSON files.
  const paragraphs = text.trim().split(/\n\s*\n+/).map((part) => part.trim()).filter(Boolean);
  return <div className="formatted-text">
    {paragraphs.map((paragraph, index) => {
      const lines = paragraph.split("\n").map((line) => line.trim()).filter(Boolean);
      const isList = lines.length > 0 && lines.every((line) => listMarker.test(line));
       if (isList) return <ul className={`reader-list ${blockScriptClass(paragraph) ?? ""}`.trim()} key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}><ScriptAwareText text={line.replace(listMarker, "")} /></li>)}</ul>;
       if (looksLikeVerse(lines)) return <p className={`reader-verse ${blockScriptClass(paragraph) ?? ""}`.trim()} key={index}><ScriptAwareText text={paragraph} /></p>;
       const content = lines.join(" ").replace(/\s+/g, " ");
       const isCitation = /\([^\n()]{2,100}\)$/.test(content) && content.length < 130;
       return <p className={`${isCitation ? "reader-citation" : ""} ${blockScriptClass(content) ?? ""}`.trim() || undefined} key={index}><ScriptAwareText text={content} /></p>;
    })}
  </div>;
}
