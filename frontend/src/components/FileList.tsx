import { useState, useEffect, useCallback } from "react";
import { listFiles, deleteFile, type FileItem } from "../lib/api";

interface FileListProps {
  refreshTrigger: number;
}

export function FileList({ refreshTrigger }: FileListProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await listFiles();
      setFiles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load files");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles, refreshTrigger]);

  const handleDelete = async (file: FileItem) => {
    if (!confirm(`Delete "${file.filename}"?`)) return;
    try {
      setDeleting(file.key);
      await deleteFile(file.key);
      setFiles((prev) => prev.filter((f) => f.key !== file.key));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete file");
    } finally {
      setDeleting(null);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString();
  };

  if (loading && files.length === 0) {
    return (
      <div className="file-list-section">
        <h2>My Files</h2>
        <div className="loading-spinner">
          <div className="spinner" />
          <p>Loading files...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="file-list-section">
      <div className="file-list-header">
        <h2>My Files</h2>
        <button className="btn btn-ghost btn-sm" onClick={fetchFiles} disabled={loading}>
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {files.length === 0 ? (
        <div className="empty-state">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.3">
            <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
            <polyline points="13 2 13 9 20 9" />
          </svg>
          <p>No files yet. Upload your first file above!</p>
        </div>
      ) : (
        <div className="file-table-wrapper">
          <table className="file-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Size</th>
                <th>Modified</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.key}>
                  <td className="file-name-cell">
                    <span className="file-icon">📄</span>
                    {file.filename}
                  </td>
                  <td className="file-size-cell">{formatSize(file.size)}</td>
                  <td className="file-date-cell">{formatDate(file.lastModified)}</td>
                  <td className="file-actions-cell">
                    <a
                      href={file.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                      title="Download"
                    >
                      ⬇
                    </a>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(file)}
                      disabled={deleting === file.key}
                      title="Delete"
                    >
                      {deleting === file.key ? "..." : "🗑"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
