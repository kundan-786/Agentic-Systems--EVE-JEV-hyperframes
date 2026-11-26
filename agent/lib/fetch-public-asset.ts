import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const MAX_BYTES = 3 * 1024 * 1024;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const privateRanges = new BlockList();
privateRanges.addSubnet("0.0.0.0", 8, "ipv4");
privateRanges.addSubnet("10.0.0.0", 8, "ipv4");
privateRanges.addSubnet("127.0.0.0", 8, "ipv4");
privateRanges.addSubnet("169.254.0.0", 16, "ipv4");
privateRanges.addSubnet("172.16.0.0", 12, "ipv4");
privateRanges.addSubnet("192.168.0.0", 16, "ipv4");
privateRanges.addAddress("::1", "ipv6");
privateRanges.addSubnet("fc00::", 7, "ipv6");
privateRanges.addSubnet("fe80::", 10, "ipv6");

function parseHttpsUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("URL must be a valid absolute https:// URL.");
  }
  if (url.protocol !== "https:") {
    throw new Error("URL must start with https://");
  }
  return url;
}

function assertPublicHostname(hostname: string): void {
  const host = hostname.replace(/^\[(.*)\]$/u, "$1");
  const ipVersion = isIP(host);
  if (ipVersion !== 0) {
    if (privateRanges.check(host, ipVersion === 4 ? "ipv4" : "ipv6")) {
      throw new Error("URL must not target private or reserved IP addresses.");
    }
    return;
  }
  const lower = host.toLowerCase();
  if (lower === "localhost" || lower.endsWith(".localhost")) {
    throw new Error("URL must not target localhost.");
  }
}

async function assertPublicDns(hostname: string): Promise<void> {
  const records = await lookup(hostname, { all: true, verbatim: true });
  for (const record of records) {
    const family = record.family === 4 ? "ipv4" : "ipv6";
    if (privateRanges.check(record.address, family)) {
      throw new Error("URL must not resolve to a private or reserved IP address.");
    }
  }
}

async function readBoundedBody(
  response: Response,
  maxBytes: number,
): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array();

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        throw new Error(`Response too large (max ${maxBytes} bytes).`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

export async function fetchPublicAsset(
  rawUrl: string,
  options?: { signal?: AbortSignal; maxBytes?: number },
): Promise<{ bytes: Uint8Array; contentType: string; url: string }> {
  const maxBytes = options?.maxBytes ?? MAX_BYTES;
  let url = parseHttpsUrl(rawUrl);

  for (let redirects = 0; redirects <= 10; redirects++) {
    assertPublicHostname(url.hostname);
    await assertPublicDns(url.hostname);

    const response = await fetch(url, {
      redirect: "manual",
      signal: options?.signal,
      headers: {
        Accept: "image/*,*/*;q=0.8",
        "User-Agent":
          "Mozilla/5.0 (compatible; VoyageAgent/1.0; +https://eve.dev)",
      },
    });

    const location = response.headers.get("location");
    if (location && REDIRECT_STATUSES.has(response.status) && redirects < 10) {
      url = parseHttpsUrl(new URL(location, url).toString());
      continue;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch image (HTTP ${response.status}).`);
    }

    const bytes = await readBoundedBody(response, maxBytes);
    const contentType = response.headers.get("content-type") ?? "application/octet-stream";
    if (!contentType.startsWith("image/")) {
      throw new Error(`URL did not return an image (content-type: ${contentType}).`);
    }

    return { bytes, contentType, url: url.toString() };
  }

  throw new Error("Too many redirects.");
}
