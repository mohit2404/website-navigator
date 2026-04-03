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
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(249,237,214,0.07) 1.5px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
      />

      <FileUploader onUrlsExtracted={handleUrlsExtracted} />
    </main>
  );
}
