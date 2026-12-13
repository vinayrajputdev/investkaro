"use client";

import { useState } from "react";
import { Play } from "@phosphor-icons/react";

/**
 * Shows the thumbnail first and loads the player only on click, from
 * youtube-nocookie.com, so the page itself sets no YouTube cookies.
 */
export default function YtPlayer({ id, title, play }: { id: string; title: string; play: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-[16px] bg-navy">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`${play}: ${title}`} className="group absolute inset-0 cursor-pointer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span className="absolute inset-0 grid place-items-center bg-navy/25 transition-colors group-hover:bg-navy/40">
            <span className="grid size-16 place-items-center rounded-full bg-[#FF0000] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.5)] transition-transform group-hover:scale-105 group-active:scale-95">
              <Play size={28} weight="fill" />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
