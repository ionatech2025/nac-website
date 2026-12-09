/**
 * Hidden-field contract between FileDrop (client upload) and server actions.
 * Field name: `${inputName}Client` → JSON ClientObjectRef | ClientObjectRef[].
 */

export type ClientObjectRef = {
  url: string;
  /** Object key in storage (preferred). */
  key: string;
  contentType: string;
  size: number;
  fileName: string;
};

/** @deprecated Use ClientObjectRef. */
export type ClientBlobRef = ClientObjectRef;

export function clientObjectFieldName(inputName: string): string {
  return `${inputName}Client`;
}

/** @deprecated Use clientObjectFieldName. */
export const clientBlobFieldName = clientObjectFieldName;

function isClientObjectRef(value: unknown): value is ClientObjectRef {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  const key =
    typeof row.key === "string"
      ? row.key
      : typeof row.pathname === "string"
        ? row.pathname
        : null;
  return (
    typeof row.url === "string" &&
    row.url.length > 0 &&
    typeof key === "string" &&
    key.length > 0 &&
    typeof row.contentType === "string" &&
    typeof row.size === "number" &&
    typeof row.fileName === "string"
  );
}

function normalizeRef(value: ClientObjectRef & { pathname?: string }): ClientObjectRef {
  return {
    url: value.url,
    key: value.key || (value as { pathname?: string }).pathname || "",
    contentType: value.contentType,
    size: value.size,
    fileName: value.fileName,
  };
}

export function parseClientObjectField(
  formData: FormData,
  inputName: string,
): ClientObjectRef[] {
  const raw = formData.get(clientObjectFieldName(inputName));
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    return list.filter(isClientObjectRef).map((row) =>
      normalizeRef(row as ClientObjectRef & { pathname?: string }),
    );
  } catch {
    return [];
  }
}

/** @deprecated Use parseClientObjectField. */
export const parseClientBlobField = parseClientObjectField;

export function filesFromForm(formData: FormData, inputName: string): File[] {
  return formData
    .getAll(inputName)
    .filter((value): value is File => value instanceof File && value.size > 0);
}

/** Prefer client object refs; fall back to multipart File fields (local). */
export function uploadSourcesFromForm(
  formData: FormData,
  inputName: string,
): Array<File | ClientObjectRef> {
  const clients = parseClientObjectField(formData, inputName);
  if (clients.length > 0) return clients;
  return filesFromForm(formData, inputName);
}

/** First upload source, or null when the field was left empty. */
export function uploadSourceFromForm(
  formData: FormData,
  inputName: string,
): File | ClientObjectRef | null {
  return uploadSourcesFromForm(formData, inputName)[0] ?? null;
}
