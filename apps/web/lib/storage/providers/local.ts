import { mkdir, unlink, writeFile, access } from "node:fs/promises";
import path from "node:path";
import type {
  CreateUploadUrlInput,
  CreateUploadUrlResult,
  ObjectStorage,
  PutObjectInput,
  SignedUrlInput,
  StoredObject,
} from "../types";

const LOCAL_ROOT = path.join(process.cwd(), "public", "uploads");

function localPath(key: string): string | null {
  const resolved = path.resolve(LOCAL_ROOT, key);
  return resolved.startsWith(LOCAL_ROOT + path.sep) ? resolved : null;
}

export function createLocalStorage(): ObjectStorage {
  return {
    provider: "local",

    publicUrl(key: string): string {
      return `/uploads/${key.replace(/^\/+/, "")}`;
    },

    async put(input: PutObjectInput): Promise<StoredObject> {
      const target = localPath(input.key);
      if (!target) throw new Error(`Invalid storage key: ${input.key}`);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, input.body);
      return { url: this.publicUrl(input.key), key: input.key };
    },

    async delete(keys: string[]): Promise<void> {
      for (const key of keys) {
        const target = localPath(key);
        if (target) await unlink(target).catch(() => undefined);
      }
    },

    async exists(key: string): Promise<boolean> {
      const target = localPath(key);
      if (!target) return false;
      try {
        await access(target);
        return true;
      } catch {
        return false;
      }
    },

    async createUploadUrl(
      input: CreateUploadUrlInput,
    ): Promise<CreateUploadUrlResult> {
      // Local has no true presign; client falls back to multipart Server Action.
      throw new Error(
        "Presigned uploads are not available for local storage. Use multipart form upload.",
      );
    },

    async getSignedUrl(input: SignedUrlInput): Promise<string> {
      return this.publicUrl(input.key);
    },

    async getObject(key: string): Promise<Buffer> {
      const { readFile } = await import("node:fs/promises");
      const target = localPath(key);
      if (!target) throw new Error(`Invalid storage key: ${key}`);
      return readFile(target);
    },
  };
}
