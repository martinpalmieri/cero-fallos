/**
 * URL and payload sanitisation for analytics.
 *
 * Pure functions with no browser or SDK imports, so the same rules are used
 * by the PostHog `before_send` hook, the Vercel Analytics `beforeSend` hook,
 * the custom capture wrapper and the unit tests.
 */
import { isAccountPath } from "@/lib/accounts/paths";
import {
  EVENT_REGISTRY,
  COMMON_V2_PROPS,
  isRegisteredEvent,
  type EventSpec,
} from "@/lib/analytics/registry";

/** Hosts that belong to this site. Same-site URLs keep a normalised path. */
export const SITE_HOSTNAMES = [
  "www.cerofallos.es",
  "cerofallos.es",
  "localhost",
  "127.0.0.1",
] as const;

const PRIVATE_ROOT_PATTERN =
  /\/(acceder|cuenta|mi-carnet|api\/account)(?=$|[/?#"\\\s])/i;
const RAW_CHALLENGE_PATTERN = /\/reto\/(?!:id(?=$|[/?#"\\\s]))[^/?#"\\\s]+/i;

/** Campaign parameters kept when their value is short and simple. */
export const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const CAMPAIGN_VALUE = /^[A-Za-z0-9._+-]{1,64}$/;

/**
 * Advertising click identifiers are unique per click. Only their presence is
 * kept, so channel classification (for example Paid Search) still works.
 */
export const CLICK_ID_KEYS = [
  "gclid",
  "gad_source",
  "gclsrc",
  "dclid",
  "gbraid",
  "wbraid",
  "fbclid",
  "msclkid",
  "twclid",
  "li_fat_id",
  "mc_cid",
  "igshid",
  "ttclid",
  "rdt_cid",
  "epik",
  "qclid",
  "sccid",
  "irclid",
  "_kx",
] as const;
export const REDACTED_CLICK_ID = "redacted";

/** Free-text or unbounded campaign fields that are never kept. */
const DROPPED_CAMPAIGN_KEYS = ["utm_term", "utm_content", "utm_id", "mc_eid"];

/**
 * Normalises a pathname for analytics. Returns null for private routes.
 * - `/reto/<token>` (and descendants) become `/reto/:id`
 * - trailing slashes are removed
 */
export function normalizePublicPath(pathname: string): string | null {
  let path = pathname.trim();
  if (!path.startsWith("/")) path = `/${path}`;
  const cut = path.search(/[?#]/);
  if (cut !== -1) path = path.slice(0, cut);
  let decoded = path;
  try {
    decoded = decodeURIComponent(path);
  } catch {
    // Keep the raw value; it is still checked below.
  }
  if (isAccountPath(path) || isAccountPath(decoded.toLowerCase()) || isAccountPath(path.toLowerCase())) {
    return null;
  }
  if (/^\/reto\/[^/]+/i.test(path)) {
    path = path.replace(/^\/reto\/[^/]+/i, "/reto/:id");
  }
  if (path.length > 1 && path.endsWith("/")) path = path.replace(/\/+$/, "");
  if (path.length > 200) path = path.slice(0, 200);
  return path || "/";
}

/** Bounded route label for event properties such as `target` or `page`. */
export function toRouteLabel(hrefOrSlug: string): string | null {
  const raw = hrefOrSlug.trim();
  if (!raw || /^[a-z]+:/i.test(raw) || raw.startsWith("//")) return null;
  const hashIndex = raw.indexOf("#");
  const hash = hashIndex === -1 ? "" : raw.slice(hashIndex + 1);
  const base = hashIndex === -1 ? raw : raw.slice(0, hashIndex);
  const path = normalizePublicPath(base || "/");
  if (!path) return null;
  const anchor = /^[a-z0-9-]{1,40}$/.test(hash) ? `#${hash}` : "";
  return `${path.toLowerCase()}${anchor}`;
}

function parseUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url;
  } catch {
    return null;
  }
}

function isSiteHost(hostname: string, extraHosts: readonly string[]): boolean {
  const host = hostname.toLowerCase();
  return (
    (SITE_HOSTNAMES as readonly string[]).includes(host) || extraHosts.includes(host)
  );
}

/**
 * Same-site URL: origin plus normalised public path, no query or fragment.
 * External URL: origin only. Private route or unparsable value: null.
 */
export function sanitizeUrl(
  raw: unknown,
  extraHosts: readonly string[] = [],
): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 4000) return null;
  const url = parseUrl(raw);
  if (!url) return null;
  if (!isSiteHost(url.hostname, extraHosts)) {
    return `${url.protocol}//${url.host}/`;
  }
  const path = normalizePublicPath(url.pathname);
  if (!path) return null;
  return `${url.protocol}//${url.host}${path}`;
}

function sanitizeReferrer(raw: unknown, extraHosts: readonly string[]): string | null {
  if (raw === "$direct") return "$direct";
  return sanitizeUrl(raw, extraHosts);
}

function sanitizeDomain(raw: unknown): string | null {
  if (raw === "$direct") return "$direct";
  if (typeof raw !== "string") return null;
  const host = raw.trim().toLowerCase();
  return /^[a-z0-9.-]{1,253}(:\d{1,5})?$/.test(host) ? host : null;
}

function stripPrefix(key: string): string {
  return key.replace(/^\$(initial_|session_entry_)?/, "").replace(/^initial_/, "");
}

/**
 * Sanitises one SDK-generated (`$`-prefixed) or campaign property.
 * Returns `undefined` to drop the property.
 */
export function sanitizeSdkProperty(
  key: string,
  value: unknown,
  extraHosts: readonly string[] = [],
): unknown {
  const base = stripPrefix(key);

  // Campaign and click identifiers (event, $initial_ and $session_entry_ variants).
  if ((CAMPAIGN_KEYS as readonly string[]).includes(base)) {
    return typeof value === "string" && CAMPAIGN_VALUE.test(value) ? value : undefined;
  }
  if ((CLICK_ID_KEYS as readonly string[]).includes(base)) {
    return value === null || value === undefined || value === "" ? undefined : REDACTED_CLICK_ID;
  }
  if (DROPPED_CAMPAIGN_KEYS.includes(base)) return undefined;

  switch (base) {
    case "current_url":
    case "url":
      return sanitizeUrl(value, extraHosts) ?? undefined;
    case "referrer":
      return sanitizeReferrer(value, extraHosts) ?? undefined;
    case "referring_domain":
      return sanitizeDomain(value) ?? undefined;
    case "pathname": {
      if (typeof value !== "string") return undefined;
      return normalizePublicPath(value) ?? undefined;
    }
    case "host":
      return sanitizeDomain(value) ?? undefined;
    default:
      break;
  }

  // Everything else must be an explicitly reviewed SDK field. Unknown fields
  // fail closed: this drops page titles, $prev_pageview_*, geolocation,
  // search keywords derived from the referrer ($session_entry_ph_keyword),
  // feature-flag and recording metadata, and anything a future SDK adds.
  if (key.startsWith("$session_entry_")) {
    return SESSION_ENTRY_ALLOWED.has(base) ? value : undefined;
  }
  if (SDK_ALLOWED_KEYS.has(key) || key.startsWith("$sdk_debug_")) {
    return typeof value === "string" && value.length > 512 ? undefined : value;
  }
  return undefined;
}

/**
 * Reviewed SDK (`$`) properties that may leave the browser. URL-bearing keys
 * are handled above and never reach this list unsanitised.
 */
const SDK_ALLOWED_KEYS = new Set([
  "$browser",
  "$browser_language",
  "$browser_language_prefix",
  "$browser_type",
  "$browser_version",
  "$config_defaults",
  "$configured_session_timeout_ms",
  "$device",
  "$device_id",
  "$device_type",
  "$geoip_disable",
  "$initialization_time",
  "$insert_id",
  "$is_identified",
  "$lib",
  "$lib_custom_api_host",
  "$lib_rate_limit_remaining_tokens",
  "$lib_version",
  "$os",
  "$os_name",
  "$os_version",
  "$pageview_id",
  "$process_person_profile",
  "$raw_user_agent",
  "$recording_status",
  "$screen_height",
  "$screen_width",
  "$sdk_dist_channel",
  "$search_engine",
  "$session_id",
  "$time",
  "$timezone",
  "$timezone_offset",
  "$viewport_height",
  "$viewport_width",
  "$window_id",
]);

/** `$session_entry_*` bases that are allowed (URL-like ones were cleaned above). */
const SESSION_ENTRY_ALLOWED = new Set(["search_engine"]);

const SDK_IDENTITY_KEYS = new Set(["token", "distinct_id"]);

function isCampaignLike(key: string): boolean {
  const base = stripPrefix(key);
  return (
    (CAMPAIGN_KEYS as readonly string[]).includes(base) ||
    (CLICK_ID_KEYS as readonly string[]).includes(base) ||
    DROPPED_CAMPAIGN_KEYS.includes(base)
  );
}

type PropertyBag = Record<string, unknown>;

/**
 * Sanitises a property bag. Custom (non-`$`) keys must be in
 * `allowedCustomKeys`; SDK keys are cleaned by `sanitizeSdkProperty`.
 */
export function sanitizePropertyBag(
  bag: PropertyBag | undefined,
  allowedCustomKeys: ReadonlySet<string>,
  extraHosts: readonly string[] = [],
): PropertyBag | undefined {
  if (!bag || typeof bag !== "object") return undefined;
  const out: PropertyBag = {};
  for (const [key, value] of Object.entries(bag)) {
    if (key.startsWith("$") || isCampaignLike(key)) {
      const cleaned = sanitizeSdkProperty(key, value, extraHosts);
      if (cleaned !== undefined) out[key] = cleaned;
      continue;
    }
    if (SDK_IDENTITY_KEYS.has(key) || allowedCustomKeys.has(key)) {
      out[key] = value;
    }
  }
  return out;
}

/** True when a serialised payload still contains private or raw-token context. */
export function containsForbiddenContext(payload: unknown): boolean {
  let text: string;
  try {
    text = JSON.stringify(payload) ?? "";
  } catch {
    return true;
  }
  return PRIVATE_ROOT_PATTERN.test(text) || RAW_CHALLENGE_PATTERN.test(text);
}

/** Minimal structural type of the SDK's `CaptureResult`. */
export type SendableEvent = {
  event: string;
  properties?: PropertyBag;
  $set?: PropertyBag;
  $set_once?: PropertyBag;
};

export type BeforeSendContext = {
  /** Current browser pathname at send time. */
  currentPathname: string;
  /** Hostname allowed in addition to SITE_HOSTNAMES (the current origin). */
  extraHosts?: readonly string[];
};

const PERSON_PROPERTY_KEYS = new Set<string>();

function allowedKeysFor(eventName: string): Set<string> {
  if (!isRegisteredEvent(eventName)) return new Set();
  const spec: EventSpec = EVENT_REGISTRY[eventName];
  return new Set([
    ...Object.keys(spec.props),
    ...(spec.v2 ? Object.keys(COMMON_V2_PROPS) : []),
  ]);
}

/**
 * The privacy gate applied to every event right before the SDK queues it.
 * Returns null to drop the event.
 */
export function sanitizeOutgoingEvent<T extends SendableEvent>(
  event: T | null,
  context: BeforeSendContext,
): T | null {
  if (!event) return null;
  if (isAccountPath(context.currentPathname)) return null;
  if (!isRegisteredEvent(event.event)) return null;

  const extraHosts = context.extraHosts ?? [];
  const properties = sanitizePropertyBag(
    event.properties,
    allowedKeysFor(event.event),
    extraHosts,
  );
  // A custom capture always reaches here with $current_url. If the SDK
  // computed it from a private route, the sanitiser removed it: drop.
  if (
    event.properties &&
    "$current_url" in event.properties &&
    !(properties && "$current_url" in properties)
  ) {
    return null;
  }

  const next: T = { ...event, properties: properties ?? {} };
  if (event.$set) next.$set = sanitizePropertyBag(event.$set, PERSON_PROPERTY_KEYS, extraHosts);
  if (event.$set_once) {
    next.$set_once = sanitizePropertyBag(event.$set_once, PERSON_PROPERTY_KEYS, extraHosts);
  }
  if (containsForbiddenContext(next)) return null;
  return next;
}
