export type StorageProvider = "gcp" | "aws" | "azure";

export interface FileUploader {
  upload(file: File, uploadUrl: string): Promise<void>;
}
