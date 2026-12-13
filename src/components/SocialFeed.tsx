import { ArrowUpRight, InstagramLogo, Play, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { SOCIAL, siteText } from "@/i18n/site";
import { latestPosts, latestVideos } from "@/lib/social";
import YtPlayer from "./YtPlayer";

// Sample Instagram tiles take turns on these brand backgrounds.
const TILE = [
  "bg-navy text-white",
  "bg-brand text-navy",
  "bg-[#e8f1fb] text-navy",
  "bg-forest text-white",
  "bg-amber text-navy",
  "bg-navy text-white",
];

/** YouTube and Instagram, refreshed hourly (lib/social.ts). Facebook is linked from the footer. */
export default async function SocialFeed({ lang }: { lang: Locale }) {
  const t = siteText[lang].social;
  const [videos, posts] = await Promise.all([latestVideos(SOCIAL.youtubeChannel, 4), latestPosts(6)]);
  const sampleVideo = videos.length === 0;
  const lead = videos[0] ?? { id: SOCIAL.youtubeSample.id, title: SOCIAL.youtubeSample.title, published: "" };
  const rest = videos.slice(1, 4);
  const samplePosts = posts.length === 0;
  const date = (iso: string) => (iso ? new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

  return (
    <section id="social" className="bg-wash py-20 md:py-28" aria-labelledby="social-title">
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 id="social-title" className="font-display text-balance text-[2.1rem] font-semibold leading-[1.12] tracking-[-0.025em] text-navy sm:text-[2.6rem] md:text-[3.1rem]">
            {t.title}
          </h2>
          <p className="mt-4 text-[17px] text-navy/65 md:text-[19px]">{t.sub}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* YouTube */}
          <div className="flex flex-col rounded-[24px] border border-line bg-white p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-[12px] bg-[#FF0000] text-white">
                  <YoutubeLogo size={26} weight="fill" />
                </span>
                <h3 className="font-display text-[1.4rem] font-semibold text-navy">{t.yt}</h3>
              </div>
              <a href={SOCIAL.youtubeSub} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF0000] px-5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5">
                {t.subscribe}
                <ArrowUpRight size={16} weight="bold" />
              </a>
            </div>

            <div className="mt-6">
              <YtPlayer id={lead.id} title={lead.title} play={t.play} />
              <p className="mt-4 line-clamp-2 text-[17px] font-semibold leading-snug text-navy">{lead.title}</p>
              {sampleVideo ? (
                <p className="mt-1.5 text-[14px] text-navy/55">{t.ytSample}</p>
              ) : (
                <p className="mt-1 text-[13px] text-navy/55">{date(lead.published)}</p>
              )}
            </div>

            {rest.length > 0 && (
              <ul className="mt-6 grid grid-cols-3 gap-3 border-t border-line pt-6" aria-label={t.more}>
                {rest.map((v) => (
                  <li key={v.id}>
                    <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="group block">
                      <span className="relative block aspect-video overflow-hidden rounded-[10px] bg-navy">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
                        <span className="absolute bottom-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-white/95 text-[#FF0000]">
                          <Play size={12} weight="fill" />
                        </span>
                      </span>
                      <span className="mt-2 line-clamp-2 block text-[13px] font-medium leading-snug text-navy/80">{v.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Instagram */}
          <div className="flex flex-col rounded-[24px] border border-line bg-white p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-[12px] bg-[linear-gradient(45deg,#f58529,#dd2a7b,#8134af,#515bd4)] text-white">
                  <InstagramLogo size={26} weight="bold" />
                </span>
                <span>
                  <h3 className="font-display text-[1.4rem] font-semibold leading-tight text-navy">{t.insta}</h3>
                  <span className="block text-[13px] text-navy/55">{SOCIAL.instagramHandle}</span>
                </span>
              </div>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5">
                {t.follow}
                <ArrowUpRight size={16} weight="bold" />
              </a>
            </div>

            <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {samplePosts
                ? t.samplePosts.map((p, i) => (
                    <li key={p.text}>
                      <a
                        href={SOCIAL.instagram}
                        target="_blank"
                        rel="noopener"
                        className={`group relative flex aspect-square flex-col justify-between overflow-hidden rounded-[14px] p-3.5 ${TILE[i % TILE.length]}`}
                      >
                        <span className="w-fit rounded-full bg-current/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide">{p.tag}</span>
                        <span className="font-display text-[14px] font-semibold leading-snug sm:text-[15px]">{p.text}</span>
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold opacity-75">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/brand/mark.svg" alt="" className="size-4" />
                          InvestKaro
                        </span>
                        <span className="absolute inset-0 grid place-items-center bg-navy/0 opacity-0 transition-[opacity,background-color] group-hover:bg-navy/45 group-hover:opacity-100">
                          <InstagramLogo size={30} weight="bold" className="text-white" />
                        </span>
                      </a>
                    </li>
                  ))
                : posts.map((p) => (
                    <li key={p.id}>
                      <a href={p.permalink} target="_blank" rel="noopener" className="group relative block aspect-square overflow-hidden rounded-[14px] bg-navy">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.thumb} alt={p.caption} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" />
                        {p.video && (
                          <span className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-navy">
                            <Play size={14} weight="fill" />
                          </span>
                        )}
                        <span className="absolute inset-0 grid place-items-center bg-navy/0 opacity-0 transition-[opacity,background-color] group-hover:bg-navy/45 group-hover:opacity-100">
                          <InstagramLogo size={30} weight="bold" className="text-white" />
                        </span>
                      </a>
                    </li>
                  ))}
            </ul>
            {samplePosts && <p className="mt-4 text-[14px] text-navy/55">{t.instaSample}</p>}
          </div>
        </div>
      </div>
    </section>
  );
}
