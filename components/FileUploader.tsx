"use client";

import * as React from "react";
import {
  Upload,
  FileSpreadsheet,
  AlertCircle,
  Loader,
  Download,
} from "lucide-react";
import { ParseResponse, UrlEntry } from "@/types";
import EXAMPLE_DATA from "@/data/example.json";

interface Props {
  onUrlsExtracted: (urls: UrlEntry[], fileName: string) => void;
}

function downloadExampleCSV() {
  const headers = ["url", "name", "row", "sheet"];
  const csvContent = [
    headers.join(","),
    ...EXAMPLE_DATA.map((item) =>
      [item.url, item.name, item.row, item.sheet].join(","),
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", "example-urls.csv");
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function FileUploader({ onUrlsExtracted }: Props) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const processFile = React.useCallback(
    async (file: File) => {
      setError(null);
      setSelectedFile(file);
      setIsLoading(true);

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch("/api/parse", {
          method: "POST",
          body: formData,
        });

        const data: ParseResponse = await res.json();

        if (!res.ok || !data.success) {
          setError(data.error || "Something went wrong.");
          setIsLoading(false);
          return;
        }

        onUrlsExtracted(data.urls, data.fileName);
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [onUrlsExtracted],
  );

  const handleDrop = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Hero text */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-6 bg-primary/10 border text-primary">
          Radhe Radhe — WebNavigator
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight mb-4">
          Navigate the Web
          <br />
          <span className="text-primary">from a Spreadsheet.</span>
        </h1>
        <p>
          Upload your Excel or CSV file with URLs and browse them one by one.
        </p>
      </div>

      {/* Drop Zone */}
      <label
        className={`drop-zone cursor-pointer rounded-2xl h-54 grid place-items-center bg-surface p-10 text-center transition-all bg-muted/10 duration-300 ${isDragging ? "drop-zone-active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xlsx,.xls,.csv,.ods"
          onChange={handleFileInput}
          className="hidden"
          disabled={isLoading}
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <Loader className="animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-primary/10 border border-primary">
              {selectedFile ? (
                <FileSpreadsheet className="size-5 text-primary" />
              ) : (
                <Upload className="size-5 text-primary" />
              )}
            </div>
            <div>
              <p className="font-semibold text-lg">
                {isDragging ? "Drop it here!" : "Drag & drop your file here"}
              </p>
              <p className="text-sm mt-1">
                or click to browse · Supports .xlsx, .xls, .csv, .ods
              </p>
            </div>
          </div>
        )}
      </label>

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-start gap-3 p-4 rounded-xl animate-fade-up border border-danger bg-danger/10">
          <AlertCircle className="size-4 text-danger" />
          <div>
            <p className="text-sm font-medium text-danger">{error}</p>
            <button
              className="text-xs mt-1 underline"
              onClick={() => {
                setError(null);
                setSelectedFile(null);
              }}
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Download Example */}
      <div className="mt-8 text-center">
        <p className="text-sm text-muted/50 mb-3">Need help getting started?</p>
        <button
          onClick={downloadExampleCSV}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-muted/10 hover:bg-muted/5 text-sm font-medium transition-colors cursor-pointer"
        >
          <Download className="size-4" />
          Download Example CSV
        </button>
      </div>
    </div>
  );
}
