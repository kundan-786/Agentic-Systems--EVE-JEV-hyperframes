function stripTrackingParams(url: string): string {
  try {
    const parsed = new URL(url);
    for (const key of [...parsed.searchParams.keys()]) {
      if (key.startsWith("utm_")) parsed.searchParams.delete(key);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

async function searchWikimediaImages(query: string): Promise<string[]> {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: query,
    gsrlimit: "10",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: "960",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
  if (!response.ok) {
    throw new Error(`Wikimedia search failed (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    query?: { pages?: Record<string, { thumbnail?: { source?: string } }> };
  };

  const pages = data.query?.pages ?? {};
  return Object.values(pages)
    .map((page) => page.thumbnail?.source)
    .filter((url): url is string => typeof url === "string" && url.startsWith("https://"))
    .map(stripTrackingParams);
}

export async function searchImageCandidates(query: string): Promise<string[]> {
  const urls = await searchWikimediaImages(query);
  return [...new Set(urls)];
}
