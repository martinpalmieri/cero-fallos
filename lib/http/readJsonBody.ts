const MAX_BODY_BYTES = 32 * 1024;

type JsonResult =
  | { ok: true; value: unknown; status?: never }
  | { ok: false; status: 400 | 413 | 415 };

/** Bound real bytes before decoding/parsing, even with a false Content-Length. */
export async function readJsonBody(request: Request, maxBytes = MAX_BODY_BYTES): Promise<JsonResult> {
  const reject = (status: 400 | 413 | 415): JsonResult => {
    void request.body?.cancel().catch(() => undefined);
    return { ok: false, status };
  };
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return reject(415);
  const length = request.headers.get("content-length");
  if (length && /^\d+$/.test(length) && Number(length) > maxBytes) return reject(413);
  if (!request.body) return { ok: false, status: 400 };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        void reader.cancel().catch(() => undefined);
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) };
  } catch {
    void reader.cancel().catch(() => undefined);
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}
