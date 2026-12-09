/** Provider-agnostic object storage contract. */

export type StoredObject = { url: string; key: string };

export type PutObjectInput = {
  key: string;
  body: Buffer;
  contentType: string;
};

export type CreateUploadUrlInput = {
  key: string;
  contentType: string;
  /** Max object size hint for clients; providers may ignore. */
  maxBytes?: number;
  expiresInSeconds?: number;
};

export type CreateUploadUrlResult = {
  key: string;
  uploadUrl: string;
  publicUrl: string;
  headers: Record<string, string>;
};

export type SignedUrlInput = {
  key: string;
  expiresInSeconds?: number;
};

export interface ObjectStorage {
  readonly provider: string;
  put(input: PutObjectInput): Promise<StoredObject>;
  delete(keys: string[]): Promise<void>;
  exists(key: string): Promise<boolean>;
  publicUrl(key: string): string;
  createUploadUrl(input: CreateUploadUrlInput): Promise<CreateUploadUrlResult>;
  getSignedUrl(input: SignedUrlInput): Promise<string>;
  /** Read object bytes (server-side). */
  getObject?(key: string): Promise<Buffer>;
}
