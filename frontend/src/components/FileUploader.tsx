import { useState, useRef, useCallback } from "react";
import { getUploadUrl, uploadFileToS3 } from "../lib/api";

interface UploadingFile {
  file: File;
  progress: number;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

interface FileUploaderProps {
  onUploadComplete: () => void;
}

export function FileUploader({ onUploadComplete }: FileUploaderProps) {
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    async (newFiles: FileList | File[]) => {
      const items: UploadingFile[] = Array.from(newFiles).map((f) => ({
        file: f,
        progress: 0,
        status: "pending" as const,
      }));

      setFiles((prev) => [...prev, ...items]);

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        try {
          setFiles((prev) =>
            prev.map((f) =>
              f.file === item.file ? { ...f, status: "uploading" } : f
            )
          );

          const { uploadUrl } = await getUploadUrl(
            item.file.name,
            item.file.type || "application/octet-stream"
          );

          await uploadFileToS3(uploadUrl, item.file, (percent) => {
            setFiles((prev) =>
              prev.map((f) =>
                f.file === item.file ? { ...f, progress: percent } : f
              )
            );
          });

          setFiles((prev) =>
            prev.map((f) =>
              f.file === item.file
                ? { ...f, status: "done", progress: 100 }
                : f
            )
          );
        } catch (err) {
          setFiles((prev) =>
            prev.map((f) =>
              f.file === item.file
                ? {
                    ...f,
                    status: "error",
                    error: err instanceof Error ? err.message : "Upload failed",
                  }
                : f
            )
          );
        }
      }

      onUploadComplete();
    },
    [onUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const clearCompleted = () => {
    setFiles((prev) => prev.filter((f) => f.status !== "done"));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  return (
    <div className="uploader-section">
      <div
        className={`drop-zone ${isDragging ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="drop-zone-icon">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <p className="drop-zone-text">
          {isDragging ? "Drop files here" : "Drag & drop files or click to browse"}
        </p>
        <p className="drop-zone-hint">No file size limit</p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
          style={{ display: "none" }}
          id="file-input"
        />
      </div>

      {files.length > 0 && (
        <div className="upload-list">
          <div className="upload-list-header">
            <h3>Uploads</h3>
            {files.some((f) => f.status === "done") && (
              <button className="btn btn-ghost btn-sm" onClick={clearCompleted}>
                Clear completed
              </button>
            )}
          </div>
          {files.map((f, i) => (
            <div key={`${f.file.name}-${i}`} className={`upload-item upload-${f.status}`}>
              <div className="upload-item-info">
                <span className="upload-item-name">{f.file.name}</span>
                <span className="upload-item-size">{formatSize(f.file.size)}</span>
              </div>
              {f.status === "uploading" && (
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${f.progress}%` }}
                  />
                </div>
              )}
              {f.status === "done" && (
                <span className="upload-status-icon done">✓</span>
              )}
              {f.status === "error" && (
                <span className="upload-status-icon error" title={f.error}>✕</span>
              )}
              {f.status === "pending" && (
                <span className="upload-status-icon pending">⏳</span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
