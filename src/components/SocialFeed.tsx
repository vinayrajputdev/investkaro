import { ArrowUpRight, FacebookLogo, InstagramLogo, Play, YoutubeLogo } from "@phosphor-icons/react/dist/ssr";
import type { Locale } from "@/i18n";
import { SOCIAL, siteText } from "@/i18n/site";
import { latestReels, latestVideos } from "@/lib/social";
import FbPage from "./FbPage";

/** YouTube, Instagram reels and Facebook, refreshed hourly (lib/social.ts). */
export default async function SocialFeed({ lang }: { lang: Locale }) {
  const t = siteText[lang].social;
  const [videos, reels] = await Promise.all([latestVideos(SOCIAL.youtubeChannel), latestReels()]);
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

        {/* YouTube */}
        <div className="mt-12 rounded-[24px] border border-line bg-white p-5 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[12px] bg-[#FF0000] text-white">
                <YoutubeLogo size={26} weight="fill" />
              </span>
              <h3 className="font-display text-[1.4rem] font-semibold text-navy">{t.yt}</h3>
            </div>
            <a href={SOCIAL.youtubeSub} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF0000] px-5 text-[15px] font-semibold text-white">
              {t.subscribe}
              <ArrowUpRight size={16} weight="bold" />
            </a>
          </div>
          {videos.length ? (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => (
                <li key={v.id}>
                  <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" className="group block">
                    <span className="relative block aspect-video overflow-hidden rounded-[14px] bg-navy">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                      <span className="absolute inset-0 grid place-items-center bg-navy/20 transition-colors group-hover:bg-navy/35">
                        <span className="grid size-14 place-items-center rounded-full bg-white/95 text-[#FF0000] shadow-lg">
                          <Play size={24} weight="fill" />
                        </span>
                      </span>
                    </span>
                    <span className="mt-3 line-clamp-2 block text-[16px] font-semibold leading-snug text-navy">{v.title}</span>
                    <span className="mt-1 block text-[13px] text-navy/55">{date(v.published)}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-[16px] bg-[#FF0000]/[0.05] px-6 py-12 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-white text-[#FF0000] shadow-sm">
                <Play size={28} weight="fill" />
              </span>
              <p className="max-w-[46ch] text-[16px] text-navy/70">{t.ytEmpty}</p>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Instagram reels */}
          <div className="rounded-[24px] border border-line bg-white p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-[12px] bg-[linear-gradient(45deg,#f58529,#dd2a7b,#8134af,#515bd4)] text-white">
                  <InstagramLogo size={26} weight="bold" />
                </span>
                <h3 className="font-display text-[1.4rem] font-semibold text-navy">{t.insta}</h3>
              </div>
              <a href={SOCIAL.instagram} target="_blank" rel="noopener" className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-[15px] font-semibold text-white">
                {t.follow}
                <ArrowUpRight size={16} weight="bold" />
              </a>
            </div>
            {reels.length ? (
              <ul className="mt-6 grid grid-cols-2 gap-3">
                {reels.map((r) => (
                  <li key={r.id}>
                    <a href={r.permalink} target="_blank" rel="noopener" className="group relative block aspect-[9/16] overflow-hidden rounded-[14px] bg-navy">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.thumb} alt={r.caption} loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 to-transparent p-3 text-[13px] font-medium leading-snug text-white line-clamp-2">{r.caption}</span>
                      <span className="absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-white/90 text-navy">
                        <Play size={16} weight="fill" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noopener"
                className="mt-6 flex min-h-[300px] flex-col items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#feda75_0%,#fa7e1e_25%,#d62976_55%,#962fbf_80%,#4f5bd5_100%)] p-8 text-center text-white"
              >
                <InstagramLogo size={56} weight="bold" />
                <span className="font-display mt-4 text-[1.5rem] font-semibold">{SOCIAL.instagramHandle}</span>
                <span className="mt-2 max-w-[36ch] text-[15px] text-white/90">{t.instaEmpty}</span>
              </a>
            )}
          </div>

          {/* Facebook */}
          <div className="rounded-[24px] border border-line bg-white p-5 md:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-[12px] bg-[#1877F2] text-white">
                <FacebookLogo size={26} weight="fill" />
              </span>
              <h3 className="font-display text-[1.4rem] font-semibold text-navy">{t.fb}</h3>
            </div>
            <div className="mt-6">
              <FbPage page={SOCIAL.facebook} load={t.fbLoad} note={t.fbNote} open={t.fbOpen} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
