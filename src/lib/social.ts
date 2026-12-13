// Latest posts from InvestKaro's own channels. Each list is cached and
// refreshed in the background every hour, so a new video or reel shows up on
// the site without a redeploy (client feedback 13 Dec).
import { cacheLife } from "next/cache";

export type Video = { id: string; title: string; published: string };
export type Reel = { id: string; permalink: string; thumb: string; caption: string };

const unescape = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** Public uploads feed of a YouTube channel (no API key needed). */
export async function latestVideos(channelId: string, max = 6): Promise<Video[]> {
  "use cache";
  cacheLife("hours");
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
    if (!r.ok) return [];
    const xml = await r.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
      .map(([, e]) => ({
        id: /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(e)?.[1] ?? "",
        title: unescape(/<title>([^<]*)<\/title>/.exec(e)?.[1] ?? ""),
        published: /<published>([^<]+)<\/published>/.exec(e)?.[1] ?? "",
      }))
      .filter((v) => v.id)
      .slice(0, max);
  } catch {
    return [];
  }
}

/**
 * Latest reels from the Instagram account. Instagram has no public feed, so
 * this needs a long-lived Instagram API access token from InvestKaro's
 * professional account, set as INSTAGRAM_ACCESS_TOKEN on the server. Without
 * it the section shows a "Follow" card instead.
 */
export async function latestReels(max = 4): Promise<Reel[]> {
  "use cache";
  cacheLife("hours");
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];
  try {
    const fields = "id,media_type,media_product_type,thumbnail_url,media_url,permalink,caption";
    const r = await fetch(`https://graph.instagram.com/me/media?fields=${fields}&limit=30&access_token=${encodeURIComponent(token)}`);
    if (!r.ok) return [];
    const j = (await r.json()) as {
      data?: { id: string; media_type: string; media_product_type?: string; thumbnail_url?: string; media_url?: string; permalink: string; caption?: string }[];
    };
    return (j.data ?? [])
      .filter((m) => m.media_type === "VIDEO" || m.media_product_type === "REELS")
      .map((m) => ({ id: m.id, permalink: m.permalink, thumb: m.thumbnail_url ?? m.media_url ?? "", caption: (m.caption ?? "").split("\n")[0] }))
      .filter((m) => m.thumb)
      .slice(0, max);
  } catch {
    return [];
  }
}
