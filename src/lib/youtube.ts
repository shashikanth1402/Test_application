const CHANNEL_ID = "UCp2qwj0xQddZVoonriwvjuA";
const CHANNEL_HANDLE = "@Govtexam_prep";

export { CHANNEL_ID, CHANNEL_HANDLE };

export type YTVideo = {
  id: string;
  title: string;
  published: string;
  thumbnail: string;
};

// Fetch recent videos via YouTube RSS — no API key needed
export async function getRecentVideos(): Promise<YTVideo[]> {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
      { next: { revalidate: 300 } } // cache 5 minutes
    );
    if (!res.ok) return [];

    const xml = await res.text();

    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];

    return entries.slice(0, 8).map((match) => {
      const block = match[1];
      const id        = block.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1] ?? "";
      const title     = block.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
      const published = block.match(/<published>(.*?)<\/published>/)?.[1] ?? "";
      const thumbnail = `https://img.youtube.com/vi/${id}/mqdefault.jpg`;
      return { id, title, published, thumbnail };
    }).filter((v) => v.id);
  } catch {
    return [];
  }
}

// Check if channel is currently live by scraping the channel /live page
export async function getChannelLiveStatus(): Promise<{ isLive: boolean; videoId?: string; title?: string }> {
  try {
    const res = await fetch(
      `https://www.youtube.com/channel/${CHANNEL_ID}/live`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 60 }, // re-check every 60s
      }
    );
    const html = await res.text();

    // YouTube embeds canonical video ID in the page when live
    const videoId = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/)?.[1];
    const isLive  = html.includes('"isLive":true') || html.includes('"hlsManifestUrl"');
    const title   = html.match(/"title":"([^"]+)"/)?.[1];

    if (isLive && videoId) return { isLive: true, videoId, title };
    return { isLive: false };
  } catch {
    return { isLive: false };
  }
}
