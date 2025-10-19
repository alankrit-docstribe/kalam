import { FileUploader, StorageProvider } from "./types";

class GCPUploader implements FileUploader {
  async upload(file: File, uploadUrl: string): Promise<void> {
    const res = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
      mode: "cors",
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(
        `GCS upload failed ${res.status} ${res.statusText} ${err}`
      );
    }
  }
}

class S3Uploader implements FileUploader {
  async upload(file: File, uploadUrl: string): Promise<void> {
    // S3 pre-signed PUT works similarly
    const res = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
      mode: "cors",
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(
        `S3 upload failed ${res.status} ${res.statusText} ${err}`
      );
    }
  }
}

class AzureBlobUploader implements FileUploader {
  async upload(file: File, uploadUrl: string): Promise<void> {
    // Azure SAS generally uses PUT with content-type as well
    const res = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "x-ms-blob-type": "BlockBlob", "Content-Type": file.type },
      body: file,
      mode: "cors",
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(
        `Azure Blob upload failed ${res.status} ${res.statusText} ${err}`
      );
    }
  }
}

export function getUploader(provider: StorageProvider): FileUploader {
  switch (provider) {
    case "gcp":
      return new GCPUploader();
    case "aws":
      return new S3Uploader();
    case "azure":
      return new AzureBlobUploader();
    default:
      return new GCPUploader();
  }
}
