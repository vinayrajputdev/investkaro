"use client";

import { useState } from "react";
import { FacebookLogo } from "@phosphor-icons/react";

/**
 * Facebook's official Page box (timeline). Loaded only when the visitor asks,
 * because Facebook sets its own cookies and the site promises essential
 * cookies only until then.
 */
export default function FbPage({ page, load, note, open }: { page: string; load: string; note: string; open: string }) {
  const [on, setOn] = useState(false);
  const src = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(page)}&tabs=timeline&width=500&height=560&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;
  if (on)
    return (
      <iframe
        title="InvestKaro on Facebook"
        src={src}
        width={500}
        height={560}
        loading="lazy"
        allow="encrypted-media; picture-in-picture; web-share"
        className="mx-auto block h-[560px] w-full max-w-[500px] rounded-[16px] border-0 bg-white"
      />
    );
  return (
    <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-[16px] bg-[#1877F2]/[0.06] p-6 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-[#1877F2] text-white">
        <FacebookLogo size={34} weight="fill" />
      </span>
      <button
        type="button"
        onClick={() => setOn(true)}
        className="mt-5 inline-flex h-12 items-center rounded-full bg-[#1877F2] px-6 text-[15px] font-semibold text-white transition-transform active:scale-[0.97]"
      >
        {load}
      </button>
      <p className="mt-3 max-w-[34ch] text-[13px] leading-snug text-navy/55">{note}</p>
      <a href={page} target="_blank" rel="noopener" className="mt-3 text-[14px] font-semibold text-[#1877F2] underline-offset-4 hover:underline">
        {open}
      </a>
    </div>
  );
}
