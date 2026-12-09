import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { joinPublicUrl, type R2Config } from "../config";
import type {
  CreateUploadUrlInput,
  CreateUploadUrlResult,
  ObjectStorage,
  PutObjectInput,
  SignedUrlInput,
  StoredObject,
} from "../types";

function clientFrom(config: R2Config): S3Client {
  return new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: true,
    // Prevent AWS SDK v3 from baking empty-body CRC32 checksums into presigned PUT URLs.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

async function streamToBuffer(
  body: ReadableStream | NodeJS.ReadableStream | Blob | undefined,
): Promise<Buffer> {
  if (!body) return Buffer.alloc(0);
  if (body instanceof Blob) {
    return Buffer.from(await body.arrayBuffer());
  }
  const chunks: Buffer[] = [];
  for await (const chunk of body as AsyncIterable<Uint8Array>) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export function createR2Storage(config: R2Config): ObjectStorage {
  const client = clientFrom(config);
  const bucket = config.bucketName;

  return {
    provider: "r2",

    publicUrl(key: string): string {
      return joinPublicUrl(config.publicUrl, key);
    },

    async put(input: PutObjectInput): Promise<StoredObject> {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: input.key,
          Body: input.body,
          ContentType: input.contentType,
        }),
      );
      return { url: this.publicUrl(input.key), key: input.key };
    },

    async delete(keys: string[]): Promise<void> {
      const unique = [...new Set(keys.filter(Boolean))];
      if (unique.length === 0) return;
      // R2/S3 deleteObjects accepts up to 1000 keys.
      for (let i = 0; i < unique.length; i += 1000) {
        const slice = unique.slice(i, i + 1000);
        await client
          .send(
            new DeleteObjectsCommand({
              Bucket: bucket,
              Delete: {
                Objects: slice.map((Key) => ({ Key })),
                Quiet: true,
              },
            }),
          )
          .catch((err) => {
            console.error("[storage:r2] delete failed", err);
          });
      }
    },

    async exists(key: string): Promise<boolean> {
      try {
        await client.send(
          new HeadObjectCommand({ Bucket: bucket, Key: key }),
        );
        return true;
      } catch {
        return false;
      }
    },

    async createUploadUrl(
      input: CreateUploadUrlInput,
    ): Promise<CreateUploadUrlResult> {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: input.key,
        ContentType: input.contentType,
      });
      const uploadUrl = await getSignedUrl(client, command, {
        expiresIn: input.expiresInSeconds ?? 600,
      });
      return {
        key: input.key,
        uploadUrl,
        publicUrl: this.publicUrl(input.key),
        headers: { "Content-Type": input.contentType },
      };
    },

    async getSignedUrl(input: SignedUrlInput): Promise<string> {
      const command = new GetObjectCommand({
        Bucket: bucket,
        Key: input.key,
      });
      return getSignedUrl(client, command, {
        expiresIn: input.expiresInSeconds ?? 600,
      });
    },

    async getObject(key: string): Promise<Buffer> {
      const res = await client.send(
        new GetObjectCommand({ Bucket: bucket, Key: key }),
      );
      return streamToBuffer(res.Body as never);
    },
  };
}
