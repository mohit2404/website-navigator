"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe,
  List,
  X,
  ArrowUpRight,
  Loader,
} from "lucide-react";
import { UrlEntry } from "@/types";

interface Props {
  urls: UrlEntry[];
  fileName: string;
  onReset: () => void;
}

export default function WebViewer({ urls, fileName, onReset }: Props) {
  const [current, setCurrent] = React.useState(0);
  const [iframeKey, setIframeKey] = React.useState(0);
  const [iframeLoading, setIframeLoading] = React.useState(true);
  const [iframeError, setIframeError] = React.useState(false);
  const [showSidebar, setShowSidebar] = React.useState(false);
  const [animDir, setAnimDir] = React.useState<"left" | "right">("right");
  const [isAnimating, setIsAnimating] = React.useState(false);
  const iframeRef = React.useRef<HTMLIFrameElement>(null);

  const currentEntry = urls[current];
  const progress = ((current + 1) / urls.length) * 100;

  const navigate = React.useCallback(
    (direction: "prev" | "next") => {
      if (isAnimating) return;
      const newIndex =
        direction === "next"
          ? Math.min(current + 1, urls.length - 1)
          : Math.max(current - 1, 0);
      if (newIndex === current) return;

      setAnimDir(direction === "next" ? "right" : "left");
      setIsAnimating(true);
      setIframeLoading(true);
      setIframeError(false);
      setCurrent(newIndex);
      setIframeKey((k) => k + 1);
      setTimeout(() => setIsAnimating(false), 400);
    },
    [current, urls.length, isAnimating],
  );

  const jumpTo = (index: number) => {
    setAnimDir(index > current ? "right" : "left");
    setIsAnimating(true);
    setIframeLoading(true);
    setIframeError(false);
    setCurrent(index);
    setIframeKey((k) => k + 1);
    setShowSidebar(false);
    setTimeout(() => setIsAnimating(false), 400);
  };

  // Keyboard navigation
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") navigate("next");
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") navigate("prev");
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);

  const handleIframeLoad = () => {
    setIframeLoading(false);
    setIframeError(false);
  };

  const handleIframeError = () => {
    setIframeLoading(false);
    setIframeError(true);
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Top Bar */}
      <header className="shrink-0 flex items-center gap-3 px-4 py-4 z-20 border-b border-muted/50">
        {/* Brand / Reset */}
        <button
          onClick={onReset}
          className="flex items-center gap-2 cursor-pointer hover:bg-muted/10 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:opacity-80"
          title="Upload new file"
        >
          <Globe size={16} />
          <span className="hidden sm:inline">WebNav</span>
        </button>

        <div className="h-5 w-px bg-muted/50 rounded-full" />

        {/* URL Bar */}
        <div className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg min-w-0">
          <div
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: iframeError ? "#ef4444" : "#22c55e" }}
          />
          <span className="text-sm truncate">{currentEntry.url}</span>
          <a
            href={currentEntry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 ml-auto rounded-full p-1 cursor-pointer hover:bg-muted/10"
          >
            <ArrowUpRight className="size-4" />
          </a>
        </div>

        {/* Counter */}
        <div className="shrink-0 text-sm font-semibold px-3 py-1.5 rounded-lg hidden sm:block">
          <span style={{ color: "var(--accent-gold)" }}>{current + 1}</span>
          <span style={{ color: "var(--text-secondary)" }}>
            {" "}
            / {urls.length}
          </span>
        </div>

        {/* List toggle */}
        <button
          onClick={() => setShowSidebar(!showSidebar)}
          className="p-2 rounded-lg transition-all cursor-pointer hover:bg-muted/10"
          title="Show URL list"
        >
          <List size={16} />
        </button>
      </header>

      {/* Progress Bar */}
      <div className="h-0.5 shrink-0">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #f5c842, #f97316)",
          }}
        />
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Iframe Area */}
        <div
          className={`flex-1 relative overflow-hidden transition-all duration-300 ${isAnimating ? "opacity-0" : "opacity-100"}`}
        >
          {/* Loading skeleton */}
          {iframeLoading && !iframeError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 bg-muted/10">
              <Loader className="animate-spin" />
            </div>
          )}

          {/* X-Frame blocked fallback */}
          {iframeError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 z-10 p-8 text-center">
              <div className="w-20 h-20 rounded-3xl flex items-center justify-center bg-danger/10 border text-danger">
                <Globe className="size-7" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-2">
                  Site blocked embedding
                </h3>
                <p className="text-sm mb-6 max-w-sm">
                  <strong className="text-primary">{currentEntry.name}</strong>{" "}
                  has security headers that prevent it from being embedded. Open
                  it directly instead.
                </p>
                <a
                  href={currentEntry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all hover:bg-muted/10"
                >
                  Open in new tab <ExternalLink className="size-4" />
                </a>
              </div>
            </div>
          )}

          <iframe
            key={iframeKey}
            ref={iframeRef}
            src={currentEntry.url}
            title={currentEntry.name}
            className="w-full h-full"
            onLoad={handleIframeLoad}
            onError={handleIframeError}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            style={{
              display: iframeLoading && !iframeError ? "none" : "block",
            }}
          />
        </div>

        {/* Sidebar — URL List */}
        {!showSidebar && (
          <aside className="w-72 shrink-0 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-muted/50">
              <div>
                <p className="text-sm font-bold">All URLs</p>
                <p className="text-xs mt-0.5 text-muted/50">
                  {urls.length} found in {fileName}
                </p>
              </div>
              <button
                onClick={() => setShowSidebar(false)}
                className="p-2 cursor-pointer rounded-lg hover:bg-muted/10"
              >
                <X className="soize-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2">
              {urls.map((entry, i) => (
                <button
                  key={i}
                  onClick={() => jumpTo(i)}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-all hover:bg-muted/10
                    ${i === current ? "border-l-2 border-primary" : "border-l-2 border-transparent"}
                  `}
                >
                  <span
                    className={`text-xs mt-0.5 shrink-0 w-6 text-right 
                      ${i === current ? "text-primary" : "text-muted/50"}
                    `}
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate
                        ${i === current ? "text-primary" : "text-muted/50"}
                      `}
                    >
                      {entry.name}
                    </p>
                    <p className="text-xs truncate mt-0.5 text-muted/50">
                      Sheet: {entry.sheet} · Row {entry.row}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <nav className="shrink-0 flex items-center justify-between px-6 py-4 border-t border-muted/50">
        {/* Site info */}
        <div className="flex-1 min-w-0 hidden sm:block">
          <p className="text-sm font-bold truncate">{currentEntry.name}</p>
          <p className="text-xs truncate text-muted/50">
            Sheet: {currentEntry.sheet} · Row {currentEntry.row}
          </p>
        </div>

        {/* Navigation controls */}
        <div className="flex items-center gap-3 mx-auto sm:mx-0">
          {/* Prev */}
          <button
            onClick={() => navigate("prev")}
            disabled={current === 0 || isAnimating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted/10 active:scale-95"
          >
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {/* Jump input */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm">
            <input
              type="number"
              min={1}
              max={urls.length}
              value={current + 1}
              onChange={(e) => {
                const val = parseInt(e.target.value) - 1;
                if (val >= 0 && val < urls.length) jumpTo(val);
              }}
              className="w-10 text-center text-sm font-bold bg-transparent outline-none"
            />
            <span>/ {urls.length}</span>
          </div>

          {/* Next */}
          <button
            onClick={() => navigate("next")}
            disabled={current === urls.length - 1 || isAnimating}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-muted/10 bg-muted/20 active:scale-95"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Keyboard hint */}
        <div className="flex-1 justify-end hidden lg:flex">
          <p className="text-xs text-muted/50">← → arrow keys to navigate</p>
        </div>
      </nav>
    </div>
  );
}
