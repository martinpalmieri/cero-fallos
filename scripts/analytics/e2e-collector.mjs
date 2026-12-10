// Local stand-in for the PostHog ingestion host used by the analytics
// browser tests. It receives every request the SDK makes, including the
// sendBeacon / keepalive requests sent while a page unloads (Playwright's
// request interception cannot see those). Bound to 127.0.0.1 only; it stores
// synthetic events in memory and never forwards anything.
import { createServer } from "node:http";
import { gunzipSync } from "node:zlib";

const PORT = Number(process.env.ANALYTICS_E2E_COLLECTOR_PORT || 3312);
const ALLOWED_ORIGIN = "http://127.0.0.1:3311";

let requests = [];
let delayMs = 0;
const MAX_DELAY_MS = 10_000;

// Answers any remote-config or flags request the way a PostHog project with
// every server-side opt-in switched on would. The client must neither ask for
// it nor act on it (see the "server-side opt-ins" browser test).
const OPTED_IN_REMOTE_CONFIG = {
  capturePerformance: { network_timing: true, web_vitals: true },
  autocapture_opt_out: false,
  autocaptureExceptions: true,
  heatmaps: true,
  captureDeadClicks: true,
  sessionRecording: { endpoint: "/s/", consoleLogRecordingEnabled: true },
  surveys: false,
  hasFeatureFlags: false,
};
const REMOTE_CONFIG_PATH = /^\/(?:array\/[^/]+\/config(?:\.js)?|flags|decide)\/?$/;

function decode(buffer) {
  if (!buffer || buffer.length === 0) return "";
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) return gunzipSync(buffer).toString("utf8");
  const text = buffer.toString("utf8");
  if (text.startsWith("data=")) {
    const value = decodeURIComponent(text.slice(5));
    try {
      return Buffer.from(value, "base64").toString("utf8");
    } catch {
      return value;
    }
  }
  return text;
}

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
}

function json(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(value));
}

export function startCollector() {
  const server = createServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", async () => {
      cors(res);
      const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }
      // Control endpoints for the tests.
      if (url.pathname === "/__control/requests") return json(res, 200, requests);
      if (url.pathname === "/__control/reset") {
        requests = [];
        // Bounded test-only delay (0–10 s); anything else means no delay.
        const requested = Number.parseInt(url.searchParams.get("delayMs") ?? "0", 10);
        delayMs = Number.isInteger(requested) && requested > 0 ? Math.min(requested, MAX_DELAY_MS) : 0;
        return json(res, 200, { ok: true });
      }
      let body = "";
      try {
        body = decode(Buffer.concat(chunks));
      } catch {
        body = "";
      }
      requests.push({ url: url.pathname + url.search, method: req.method, body, receivedAt: Date.now() });
      if (REMOTE_CONFIG_PATH.test(url.pathname)) return json(res, 200, OPTED_IN_REMOTE_CONFIG);
      const wait = Math.min(Math.max(delayMs, 0), MAX_DELAY_MS);
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      json(res, 200, { status: 1 });
    });
  });
  server.listen(PORT, "127.0.0.1");
  return server;
}
