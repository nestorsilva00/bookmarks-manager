const metadataFetchTimeoutMs = 3500;
const maxMetadataHtmlLength = 300_000;

const metadataImageKeys = new Set([
  "image",
  "og:image",
  "og:image:secure_url",
  "og:image:url",
  "thumbnail",
  "thumbnailurl",
  "twitter:image",
  "twitter:image:src",
]);

const thumbnailRelValues = new Set(["image_src", "thumbnail"]);

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function normalizeHttpUrl(value: string, baseUrl?: string): string | null {
  const trimmedValue = decodeHtmlEntities(value).trim();

  if (!trimmedValue || /^(data|blob|javascript):/i.test(trimmedValue)) {
    return null;
  }

  const shouldUseRawCandidate =
    Boolean(baseUrl) || /^[a-z][a-z\d+.-]*:\/\//i.test(trimmedValue);
  const candidate = shouldUseRawCandidate ? trimmedValue : `https://${trimmedValue}`;

  try {
    const url = new URL(candidate, baseUrl);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function parseHtmlAttributes(tag: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const attributePattern = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  let match: RegExpExecArray | null = null;

  while ((match = attributePattern.exec(tag))) {
    attributes[match[1].toLowerCase()] = decodeHtmlEntities(
      match[2] ?? match[3] ?? match[4] ?? "",
    );
  }

  return attributes;
}

function pushResolvedCandidate(
  candidates: string[],
  candidate: string | undefined,
): void {
  if (candidate?.trim()) {
    candidates.push(candidate);
  }
}

function collectImageValue(value: unknown, candidates: string[], depth: number): void {
  if (depth > 5 || !value) {
    return;
  }

  if (typeof value === "string") {
    pushResolvedCandidate(candidates, value);
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectImageValue(item, candidates, depth + 1);
    }
    return;
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;

    collectImageValue(record.url, candidates, depth + 1);
    collectImageValue(record.contentUrl, candidates, depth + 1);
  }
}

function collectJsonLdImages(value: unknown, candidates: string[], depth = 0): void {
  if (depth > 5 || !value || typeof value !== "object") {
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonLdImages(item, candidates, depth + 1);
    }
    return;
  }

  const record = value as Record<string, unknown>;

  collectImageValue(record.image, candidates, depth + 1);
  collectImageValue(record.thumbnailUrl, candidates, depth + 1);
  collectJsonLdImages(record["@graph"], candidates, depth + 1);
}

function extractJsonLdImageCandidates(html: string): string[] {
  const candidates: string[] = [];
  const scriptPattern =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null = null;

  while ((match = scriptPattern.exec(html))) {
    try {
      collectJsonLdImages(JSON.parse(decodeHtmlEntities(match[1]).trim()), candidates);
    } catch {
      // Invalid JSON-LD should not block bookmark creation.
    }
  }

  return candidates;
}

function extractMetadataImageCandidates(html: string): string[] {
  const candidates: string[] = [];
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];

  for (const tag of metaTags) {
    const attributes = parseHtmlAttributes(tag);
    const key = (attributes.property ?? attributes.name ?? attributes.itemprop)?.toLowerCase();

    if (key && metadataImageKeys.has(key)) {
      pushResolvedCandidate(candidates, attributes.content);
    }
  }

  candidates.push(...extractJsonLdImageCandidates(html));

  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];

  for (const tag of linkTags) {
    const attributes = parseHtmlAttributes(tag);
    const relValues = attributes.rel?.toLowerCase().split(/\s+/) ?? [];

    if (relValues.some((relValue) => thumbnailRelValues.has(relValue))) {
      pushResolvedCandidate(candidates, attributes.href);
    }
  }

  const imageTags = html.match(/<img\b[^>]*>/gi) ?? [];

  for (const tag of imageTags.slice(0, 8)) {
    const attributes = parseHtmlAttributes(tag);

    pushResolvedCandidate(
      candidates,
      attributes.src ?? attributes["data-src"] ?? attributes["data-lazy-src"],
    );
  }

  return candidates;
}

function getYouTubeVideoId(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");

  if (host === "youtu.be") {
    return url.pathname.split("/").filter(Boolean)[0] ?? null;
  }

  if (!host.endsWith("youtube.com")) {
    return null;
  }

  if (url.pathname === "/watch") {
    return url.searchParams.get("v");
  }

  const pathParts = url.pathname.split("/").filter(Boolean);

  if (["embed", "shorts", "live"].includes(pathParts[0])) {
    return pathParts[1] ?? null;
  }

  return null;
}

function getYouTubeThumbnailUrl(url: URL): string | null {
  const videoId = getYouTubeVideoId(url);

  if (!videoId || !/^[\w-]+$/.test(videoId)) {
    return null;
  }

  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

function findBestImageUrl(html: string, pageUrl: string): string | null {
  for (const candidate of extractMetadataImageCandidates(html)) {
    const imageUrl = normalizeHttpUrl(candidate, pageUrl);

    if (imageUrl) {
      return imageUrl;
    }
  }

  return null;
}

export function normalizeBookmarkImageUrl(value: string | null | undefined): string | null {
  return value ? normalizeHttpUrl(value) : null;
}

export async function resolveBookmarkImageUrl(bookmarkUrl: string): Promise<string | null> {
  const normalizedUrl = normalizeHttpUrl(bookmarkUrl);

  if (!normalizedUrl) {
    return null;
  }

  const parsedUrl = new URL(normalizedUrl);
  const youtubeThumbnailUrl = getYouTubeThumbnailUrl(parsedUrl);

  if (youtubeThumbnailUrl) {
    return youtubeThumbnailUrl;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), metadataFetchTimeoutMs);

  try {
    const response = await fetch(parsedUrl.href, {
      headers: {
        Accept: "text/html,application/xhtml+xml,image/*;q=0.8,*/*;q=0.5",
        "User-Agent": "Markly/0.1 bookmark image resolver",
      },
      redirect: "follow",
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

    if (contentType.startsWith("image/")) {
      return response.url;
    }

    if (
      contentType
      && !contentType.includes("text/html")
      && !contentType.includes("application/xhtml+xml")
    ) {
      return null;
    }

    const html = (await response.text()).slice(0, maxMetadataHtmlLength);

    return findBestImageUrl(html, response.url || parsedUrl.href);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
