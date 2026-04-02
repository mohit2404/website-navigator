"use client";

import * as React from "react";
import FileUploader from "@/components/FileUploader";
import WebViewer from "@/components/WebViewer";
import { UrlEntry } from "@/types";

export default function Home() {
  const [urls, setUrls] = React.useState<UrlEntry[]>([]);
  const [fileName, setFileName] = React.useState("");
  const [phase, setPhase] = React.useState<"upload" | "view">("view");

  const handleUrlsExtracted = (extractedUrls: UrlEntry[], name: string) => {
    setUrls(extractedUrls);
    setFileName(name);
    setPhase("view");
  };

  const handleReset = () => {
    setUrls([]);
    setFileName("");
    setPhase("upload");
  };

  if (phase === "view" && urls.length > 0) {
    return <WebViewer urls={urls} fileName={fileName} onReset={handleReset} />;
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 relative overflow-hidden">
      {/* Grid lines */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <FileUploader onUrlsExtracted={handleUrlsExtracted} />
    </main>
  );
}
