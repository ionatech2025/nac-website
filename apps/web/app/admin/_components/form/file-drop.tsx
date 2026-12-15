"use client";

import { useEffect, useState } from "react";
import { FileText, ImageUp } from "lucide-react";
import type { UploadFolder } from "../../../../lib/upload-folders";
import {
  clientObjectFieldName,
  type ClientObjectRef,
} from "../../../../lib/client-object-form";
import { uploadFileViaStorage } from "../../../../lib/client-object-upload";
import { maxUploadMbLabel } from "../../../../lib/media-limits";
import styles from "./file-drop.module.css";

type Props = {
  name: string;
  accept: string;
  kind?: "image" | "pdf";
  /** Enables browser→storage presigned upload when R2 is configured. */
  folder?: UploadFolder;
  required?: boolean;
  multiple?: boolean;
  currentUrl?: string | null;
  hint?: string;
};

export function FileDrop({
  name,
  accept,
  kind = "image",
  folder,
  required = false,
  multiple = false,
  currentUrl,
  hint,
}: Props) {
  const [files, setFiles] = useState<File[]>([]);
  const [clientRefs, setClientRefs] = useState<ClientObjectRef[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    const first = files[0];
    if (kind !== "image" || !first) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(first);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [files, kind]);

  const thumb =
    preview ??
    (kind === "image" && clientRefs[0] ? clientRefs[0].url : null) ??
    (kind === "image" ? currentUrl : null);
  const Icon = kind === "image" ? ImageUp : FileText;
  const useClient = Boolean(folder) && clientRefs.length > 0;
  const sendAsFile = !useClient && !uploading && files.length > 0;
  const defaultHint =
    hint ??
    `${kind === "pdf" ? "PDF" : "JPEG, PNG, WebP or HEIC"} · up to ${maxUploadMbLabel(kind)} MB`;

  async function onPick(list: File[]) {
    setError(null);
    setFiles(list);
    setClientRefs([]);
    if (!folder || list.length === 0) return;

    setUploading(true);
    try {
      const refs = await Promise.all(
        list.map((file) => uploadFileViaStorage(file, folder, kind)),
      );
      setClientRefs(refs);
      setFiles([]);
    } catch (err) {
      console.warn("[file-drop] client upload failed; using form file", err);
      setClientRefs([]);
      if (err instanceof Error && /must be \d+ MB/.test(err.message)) {
        setError(err.message);
        setFiles([]);
      }
    } finally {
      setUploading(false);
    }
  }

  const label =
    uploading
      ? "Uploading…"
      : clientRefs.length > 0
        ? clientRefs.length === 1
          ? clientRefs[0]!.fileName
          : `${clientRefs.length} files uploaded`
        : files.length > 0
          ? files.length === 1
            ? files[0]!.name
            : `${files.length} files selected`
          : null;

  return (
    <div className={styles.zone}>
      <input
        className={styles.input}
        type="file"
        name={sendAsFile ? name : undefined}
        accept={accept}
        required={
          required && !useClient && !uploading && files.length === 0 && !currentUrl
        }
        multiple={multiple}
        disabled={uploading}
        onChange={(e) => void onPick(Array.from(e.target.files ?? []))}
      />
      {uploading && required && !currentUrl ? (
        <input
          className={styles.pendingGate}
          type="text"
          value=""
          required
          readOnly
          tabIndex={-1}
          aria-hidden
        />
      ) : null}
      {useClient ? (
        <input
          type="hidden"
          name={clientObjectFieldName(name)}
          value={JSON.stringify(multiple ? clientRefs : clientRefs[0])}
        />
      ) : null}
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className={styles.thumb} />
      ) : (
        <span className={styles.icon}>
          <Icon size={20} aria-hidden />
        </span>
      )}
      <span className={styles.text}>
        {label ? (
          <span className={styles.fileName}>{label}</span>
        ) : (
          <span className={styles.primary}>
            <em>Click to upload</em> or drag and drop
          </span>
        )}
        <span className={styles.secondary}>
          {error
            ? error
            : uploading
              ? "Sending file directly to storage…"
              : label
                ? "Click to choose a different file"
                : currentUrl
                  ? `Current file kept unless replaced · ${defaultHint}`
                  : defaultHint}
        </span>
      </span>
    </div>
  );
}
