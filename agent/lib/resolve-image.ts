import { fetchPublicAsset } from "./fetch-public-asset.js";
import { searchImageCandidates } from "./search-image-candidates.js";

export type ResolvedImage = {
  url: string;
  mediaType: string;
  imageBase64: string;
  bytes: Buffer;
  sizeBytes: number;
};

export async function resolveImage(options: {
  query: string;
  imageUrl?: string;
  signal?: AbortSignal;
}): Promise<ResolvedImage> {
  const discovered = await searchImageCandidates(options.query);
  const candidates = options.imageUrl
    ? [options.imageUrl, ...discovered.filter((url) => url !== options.imageUrl)]
    : discovered;

  if (candidates.length === 0) {
    throw new Error(`No image candidates found for "${options.query}".`);
  }

  const errors: string[] = [];
  for (const url of candidates.slice(0, 8)) {
    try {
      const { bytes, contentType, url: resolvedUrl } = await fetchPublicAsset(url, {
        signal: options.signal,
      });
      const buffer = Buffer.from(bytes);
      return {
        url: resolvedUrl,
        mediaType: contentType,
        imageBase64: buffer.toString("base64"),
        bytes: buffer,
        sizeBytes: buffer.byteLength,
      };
    } catch (error) {
      errors.push(`${url}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  throw new Error(
    `Could not load an image for "${options.query}". Tried ${Math.min(candidates.length, 8)} URLs. ${errors.slice(0, 2).join(" | ")}`,
  );
}
