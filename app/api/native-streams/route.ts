import { NextResponse } from "next/server";
import { withCoalescedCache } from "@/app/lib/requestCache";

interface ArchiveDoc {
  identifier?: string;
  title?: string;
  mediatype?: string;
}

interface ArchiveSearchResponse {
  response?: {
    docs?: ArchiveDoc[];
  };
}

interface ArchiveMetaFile {
  name?: string;
  format?: string;
}

interface ArchiveMetaResponse {
  files?: ArchiveMetaFile[];
}

export interface NativeStreamCandidate {
  title: string;
  url: string;
  source: string;
  torrentUrl?: string;
  pageUrl?: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 100);

  if (query.length < 2) {
    return NextResponse.json(
      { streams: [] },
      { headers: { "Cache-Control": "public, s-maxage=3600" } }
    );
  }

  const streams = await withCoalescedCache<NativeStreamCandidate[]>(
    `native-streams:${query.toLowerCase()}`,
    3600_000,
    async () => {
      try {
        const searchUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(
          `title:(${query}) AND mediatype:(movies)`
        )}&fl[]=identifier&fl[]=title&rows=3&output=json`;

        const searchRes = await fetch(searchUrl, {
          signal: AbortSignal.timeout(3500),
        });
        if (!searchRes.ok) return [];

        const data = (await searchRes.json()) as ArchiveSearchResponse;
        const docs = data.response?.docs ?? [];
        const candidates = await Promise.all(
          docs.slice(0, 2).map(async (doc): Promise<NativeStreamCandidate | null> => {
            if (!doc.identifier) return null;
            const metaRes = await fetch(
              `https://archive.org/metadata/${encodeURIComponent(doc.identifier)}/files`,
              { signal: AbortSignal.timeout(3000) }
            ).catch(() => null);
            if (!metaRes || !metaRes.ok) return null;

            const meta = (await metaRes.json()) as ArchiveMetaResponse;
            const mp4File =
              (meta.files ?? []).find(
                (f) =>
                  f.name &&
                  /\.mp4$/i.test(f.name) &&
                  !/\.ia\.mp4$/i.test(f.name)
              ) ?? (meta.files ?? []).find((f) => f.name && /\.mp4$/i.test(f.name));

            if (!mp4File?.name) return null;

            const torrentFile = (meta.files ?? []).find(
              (f) => f.name && /\.torrent$/i.test(f.name)
            );
            const encodedId = encodeURIComponent(doc.identifier);
            return {
              title: doc.title || query,
              url: `https://archive.org/download/${encodedId}/${encodeURIComponent(mp4File.name)}`,
              source: "Internet Archive (Public MP4)",
              torrentUrl: torrentFile?.name
                ? `https://archive.org/download/${encodedId}/${encodeURIComponent(torrentFile.name)}`
                : `https://archive.org/download/${encodedId}/${encodedId}_archive.torrent`,
              pageUrl: `https://archive.org/details/${encodedId}`,
            };
          })
        );

        return candidates.filter((item): item is NativeStreamCandidate => item !== null);
      } catch {
        return [];
      }
    }
  );

  return NextResponse.json(
    { streams },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
