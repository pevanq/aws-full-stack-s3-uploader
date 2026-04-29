import { getIdToken } from "./auth";

const API_ENDPOINT = import.meta.env.VITE_API_ENDPOINT;

async function authFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getIdToken();
  if (!token) throw new Error("Not authenticated");

  const res = await fetch(`${API_ENDPOINT}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }

  return res;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  key: string;
}

export interface FileItem {
  key: string;
  filename: string;
  size: number;
  lastModified: string;
  downloadUrl: string;
}

// Get presigned upload URL
export async function getUploadUrl(
  filename: string,
  contentType: string
): Promise<UploadUrlResponse> {
  const res = await authFetch("/upload-url", {
    method: "POST",
    body: JSON.stringify({ filename, contentType }),
  });
  return res.json();
}

// Upload file directly to S3 via presigned URL
export async function uploadFileToS3(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed: ${xhr.status}`));
    };

    xhr.onerror = () => reject(new Error("Upload failed: network error"));
    xhr.send(file);
  });
}

// List user's files
export async function listFiles(): Promise<FileItem[]> {
  const res = await authFetch("/files");
  const data = await res.json();
  return data.files;
}

// Delete a file
export async function deleteFile(key: string): Promise<void> {
  await authFetch(`/files/${encodeURIComponent(key)}`, {
    method: "DELETE",
  });
}
