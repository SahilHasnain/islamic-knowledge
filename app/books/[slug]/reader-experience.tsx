"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ScriptAwareText } from "./formatted-text";

type Props = { slug: string; topics?: ReaderTopic[]; children: ReactNode };
type ReaderTopic = { id: string; number: string; title: string };
type ReaderSettings = { fontSize: number; lineHeight: number; width: number };
type SavedPosition = { scrollY: number; progress: number };

type ProgressControlProps = {
  placement: "top" | "bottom";
  progress: number;
  scrubbing: boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
};

type SettingsControlProps = {
  placement: "header" | "bottom";
  idPrefix: string;
  icon: string;
  includeFontControls: boolean;
  settings: ReaderSettings;
  open: boolean;
  onToggle: () => void;
  onChange: (next: ReaderSettings) => void;
};

const defaultSettings: ReaderSettings = { fontSize: 16, lineHeight: 1.95, width: 790 };
const settingsKey = (slug: string) => `dar-al-kutub:reader-settings:${slug}`;
const positionKey = (slug: string) => `dar-al-kutub:reader-position:${slug}`;
const lastReadKey = (slug: string) => `dar-al-kutub:last-read:${slug}`;

const clampProgress = (value: number) => Math.min(100, Math.max(0, Math.round(value)));

function ReaderProgressControl({ placement, progress, scrubbing, ...handlers }: ProgressControlProps) {
  return (
    <div
      className={`reader-progress-control reader-progress-${placement}`}
      role="slider"
      aria-label="Reading progress"
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
      aria-valuetext={`${progress}% read`}
      tabIndex={0}
      title="Click or drag to change reading position"
      data-scrubbing={scrubbing}
      {...handlers}>
      <div className="reader-progress-hit">
        <div className="reader-progress-track">
          <div className="reader-progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
          <span className="reader-progress-thumb" style={{ left: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}

function ReaderSettingsControl({ placement, idPrefix, icon, includeFontControls, settings, open, onToggle, onChange }: SettingsControlProps) {
  const label = includeFontControls ? "Reading settings" : "More reader settings";

  return (
    <div className={`reader-settings reader-settings-${placement}`}>
      <button
        className="reader-settings-trigger"
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={`${idPrefix}-settings-menu`}
        onClick={onToggle}>
        <span className="settings-type-icon">{icon}</span>
        <span>{label}</span>
        <span className="settings-chevron">{open ? "⌃" : "⌄"}</span>
      </button>
      {open && (
        <div className="reader-settings-menu" id={`${idPrefix}-settings-menu`} aria-label={label}>
          {includeFontControls && (
            <div className="font-controls" aria-label="Text size">
              <button type="button" aria-label="Decrease text size" disabled={settings.fontSize <= 14} onClick={() => onChange({ ...settings, fontSize: Math.max(14, settings.fontSize - 1) })}>A−</button>
              <span>{settings.fontSize}</span>
              <button type="button" aria-label="Increase text size" disabled={settings.fontSize >= 22} onClick={() => onChange({ ...settings, fontSize: Math.min(22, settings.fontSize + 1) })}>A+</button>
            </div>
          )}
          <button className="setting-toggle" type="button" aria-pressed={settings.lineHeight === 2.2} onClick={() => onChange({ ...settings, lineHeight: settings.lineHeight === 2.2 ? defaultSettings.lineHeight : 2.2 })}>Line spacing <span>{settings.lineHeight === 2.2 ? "Relaxed" : "Comfortable"}</span></button>
          <button className="setting-toggle" type="button" aria-pressed={settings.width === 900} onClick={() => onChange({ ...settings, width: settings.width === 900 ? defaultSettings.width : 900 })}>Page width <span>{settings.width === 900 ? "Wide" : "Narrow"}</span></button>
        </div>
      )}
    </div>
  );
}

export default function ReaderExperience({ slug, topics = [], children }: Props) {
  const [settings, setSettings] = useState(defaultSettings);
  const [progress, setProgress] = useState(0);
  const [savedPosition, setSavedPosition] = useState<SavedPosition | null>(null);
  const [showResume, setShowResume] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [scrubbing, setScrubbing] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState(topics[0]?.id ?? "");
  const restoring = useRef(false);
  const allowSaving = useRef(false);
  const scrubbingRef = useRef(false);
  const progressValueRef = useRef(0);
  const maxScrollRef = useRef(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(lastReadKey(slug), JSON.stringify({ updatedAt: Date.now() }));
    } catch {
      // Recent-book history is optional when browser storage is unavailable.
    }

    const timer = window.setTimeout(() => {
      try {
        const storedSettings = localStorage.getItem(settingsKey(slug));
        if (storedSettings) {
          const parsed = JSON.parse(storedSettings) as Partial<ReaderSettings>;
          const nextSettings = {
            fontSize: Math.min(22, Math.max(14, parsed.fontSize ?? defaultSettings.fontSize)),
            lineHeight: parsed.lineHeight === 2.2 ? 2.2 : defaultSettings.lineHeight,
            width: parsed.width === 900 ? 900 : defaultSettings.width,
          };
          setSettings(nextSettings);
        }

        const storedPosition = localStorage.getItem(positionKey(slug));
        if (storedPosition) {
          const parsed = JSON.parse(storedPosition) as Partial<SavedPosition>;
          if (typeof parsed.scrollY === "number" && parsed.scrollY > 200) {
            const position = { scrollY: parsed.scrollY, progress: Math.min(100, Math.max(0, parsed.progress ?? 0)) };
            setSavedPosition(position);
            setShowResume(true);
          }
        }
      } catch {
        // Ignore invalid or unavailable browser storage and use the defaults.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug]);

  const refreshMaxScroll = useCallback(() => {
    maxScrollRef.current = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }, []);

  const updateActiveTopic = useCallback(() => {
    if (!topics.length) return;
    let current = topics[0]?.id ?? "";
    const checkpoint = window.scrollY + 140;

    for (const topic of topics) {
      const element = document.getElementById(topic.id);
      if (!element) continue;
      const top = element.getBoundingClientRect().top + window.scrollY;
      if (top > checkpoint) break;
      current = topic.id;
    }

    setActiveTopicId((previous) => (previous === current ? previous : current));
  }, [topics]);

  const updateProgress = useCallback(() => {
    const maxScroll = maxScrollRef.current;
    const currentProgress = maxScroll > 0 ? clampProgress((window.scrollY / maxScroll) * 100) : 0;

    if (!scrubbingRef.current) {
      progressValueRef.current = currentProgress;
      setProgress((previous) => (previous === currentProgress ? previous : currentProgress));
    }

    if (!restoring.current && allowSaving.current) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        try {
          localStorage.setItem(positionKey(slug), JSON.stringify({ scrollY: window.scrollY, progress: currentProgress }));
        } catch {
          // Reading still works when storage is disabled or full.
        }
      }, 350);
    }
  }, [slug]);

  useEffect(() => {
    if (!topics.length) return;
    const observer = new IntersectionObserver(() => updateActiveTopic(), { rootMargin: "200px 0px 200px 0px" });
    for (const topic of topics) {
      const element = document.getElementById(topic.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [topics, updateActiveTopic]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (!restoring.current) allowSaving.current = true;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateProgress);
    };
    refreshMaxScroll();
    const resizeObserver = new ResizeObserver(() => {
      refreshMaxScroll();
      if (!restoring.current && !scrubbingRef.current) updateProgress();
    });
    resizeObserver.observe(document.body);
    frame = requestAnimationFrame(updateProgress);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [refreshMaxScroll, updateProgress]);

  useEffect(() => {
    if (!settingsOpen) return;

    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest(".reader-settings")) return;
      setSettingsOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setSettingsOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [settingsOpen]);

  useEffect(() => {
    if (!topicsOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setTopicsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [topicsOpen]);

  function changeSettings(next: ReaderSettings) {
    setSettings(next);
    try {
      localStorage.setItem(settingsKey(slug), JSON.stringify(next));
    } catch {
      // Preferences remain active for this visit even if storage is unavailable.
    }
  }

  function changeFontSize(delta: number) {
    changeSettings({ ...settings, fontSize: Math.min(22, Math.max(14, settings.fontSize + delta)) });
  }

  function resumeReading() {
    if (!savedPosition) return;
    setShowResume(false);
    restoring.current = true;
    window.scrollTo({ top: savedPosition.scrollY, behavior: "smooth" });
    window.setTimeout(() => {
      restoring.current = false;
      allowSaving.current = true;
      updateProgress();
    }, 900);
  }

  const jumpToY = useCallback((top: number) => {
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    try {
      window.scrollTo(0, top);
    } finally {
      root.style.scrollBehavior = previousBehavior;
    }
  }, []);

  const seekToProgress = useCallback(
    (nextProgress: number) => {
      const target = clampProgress(nextProgress);
      progressValueRef.current = target;
      setProgress(target);

      refreshMaxScroll();
      const maxScroll = maxScrollRef.current;
      if (maxScroll > 0) {
        allowSaving.current = true;
        jumpToY((target / 100) * maxScroll);
      }
    },
    [jumpToY, refreshMaxScroll]
  );

  const progressFromPointer = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width) return progressValueRef.current;
    return clampProgress(((event.clientX - bounds.left) / bounds.width) * 100);
  }, []);

  const finishScrubbing = useCallback(() => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    setScrubbing(false);
    allowSaving.current = true;
    window.requestAnimationFrame(updateProgress);
  }, [updateProgress]);

  const onProgressPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubbingRef.current = true;
    setScrubbing(true);
    seekToProgress(progressFromPointer(event));
  };

  const onProgressPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!scrubbingRef.current) return;
    event.preventDefault();
    seekToProgress(progressFromPointer(event));
  };

  const onProgressPointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    finishScrubbing();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onProgressKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    let next = progressValueRef.current;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        next -= step;
        break;
      case "ArrowRight":
      case "ArrowUp":
        next += step;
        break;
      case "PageUp":
        next -= 10;
        break;
      case "PageDown":
        next += 10;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = 100;
        break;
      default:
        return;
    }

    event.preventDefault();
    seekToProgress(next);
    window.requestAnimationFrame(updateProgress);
  };

  const progressHandlers = {
    onPointerDown: onProgressPointerDown,
    onPointerMove: onProgressPointerMove,
    onPointerUp: onProgressPointerEnd,
    onPointerCancel: onProgressPointerEnd,
    onKeyDown: onProgressKeyDown,
  };

  const readerStyle = {
    "--reader-font-size": `${settings.fontSize}px`,
    "--reader-line-height": settings.lineHeight,
    "--reader-max-width": `${settings.width}px`,
  } as CSSProperties;

  return (
    <main className="reader-page min-h-screen bg-background text-foreground" style={readerStyle}>
      <ReaderProgressControl placement="top" progress={progress} scrubbing={scrubbing} {...progressHandlers} />

      <header className="site-header reader-header">
        <Link className="brand" href="/"><img className="brand-mark" src="/icon.png" alt="" /><span>Darul Kutub</span></Link>
        <ReaderSettingsControl
          placement="header"
          idPrefix="reader-header"
          icon="Aa"
          includeFontControls
          settings={settings}
          open={settingsOpen}
          onToggle={() => {
            setTopicsOpen(false);
            setSettingsOpen((open) => !open);
          }}
          onChange={changeSettings}
        />
        <Link className="header-link back-link" href="/"><span>←</span> Back to library</Link>
      </header>

      {showResume && savedPosition && (
        <div className="resume-prompt" role="status">
          <p><strong>Welcome back.</strong> You were about {savedPosition.progress}% through this book.</p>
          <button type="button" onClick={resumeReading}>Continue reading <span>→</span></button>
          <button className="resume-dismiss" type="button" aria-label="Dismiss continue reading" onClick={() => setShowResume(false)}>×</button>
        </div>
      )}

      {children}

      <nav className="reader-bottom-bar" aria-label="Reader controls">
        <ReaderProgressControl placement="bottom" progress={progress} scrubbing={scrubbing} {...progressHandlers} />
        <div className="reader-bottom-actions">
          <div className="reader-bottom-primary">
            <div className="reader-font-buttons" aria-label="Text size">
              <button className="reader-font-button" type="button" aria-label="Decrease text size" disabled={settings.fontSize <= 14} onClick={() => changeFontSize(-1)}>A−</button>
              <span className="reader-font-value">{settings.fontSize}</span>
              <button className="reader-font-button" type="button" aria-label="Increase text size" disabled={settings.fontSize >= 22} onClick={() => changeFontSize(1)}>A+</button>
            </div>
            <ReaderSettingsControl
              placement="bottom"
              idPrefix="reader-bottom"
              icon="⋯"
              includeFontControls={false}
              settings={settings}
              open={settingsOpen}
              onToggle={() => {
                setTopicsOpen(false);
                setSettingsOpen((open) => !open);
              }}
              onChange={changeSettings}
            />
          </div>
          <button
            className="reader-topics-trigger"
            type="button"
            aria-expanded={topicsOpen}
            aria-controls="reader-topics-sheet"
            onClick={() => {
              setSettingsOpen(false);
              setTopicsOpen(true);
            }}>
            <span className="reader-topics-icon" aria-hidden="true">☰</span>
            <span>Topics</span>
          </button>
        </div>
      </nav>

      {topicsOpen && (
        <div className="reader-topics-overlay">
          <button className="reader-topics-backdrop" type="button" aria-label="Close topics" onClick={() => setTopicsOpen(false)} />
          <div className="reader-topics-sheet" id="reader-topics-sheet" role="dialog" aria-modal="true" aria-labelledby="reader-topics-title">
            <div className="reader-topics-handle" aria-hidden="true" />
            <div className="reader-topics-head">
              <div>
                <p className="eyebrow">IN THIS BOOK</p>
                <h2 id="reader-topics-title">Topics</h2>
              </div>
              <button className="reader-topics-close" type="button" onClick={() => setTopicsOpen(false)}>Close</button>
            </div>
            <div className="reader-topics-list">
              {topics.length ? topics.map((topic) => (
                <a
                  className="reader-topics-link"
                  key={topic.id}
                  href={`#${topic.id}`}
                  aria-current={topic.id === activeTopicId ? "location" : undefined}
                  onClick={() => setTopicsOpen(false)}>
                  <span>{topic.number}</span>
                   <span><ScriptAwareText text={topic.title} />{topic.id === activeTopicId ? <small>Currently reading</small> : null}</span>
                </a>
              )) : <p className="reader-topics-empty">No topics are available for this book.</p>}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
