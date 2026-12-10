import { Quotes } from "@phosphor-icons/react/dist/ssr";
import type { CSSProperties } from "react";
import type { Dict } from "@/i18n";
import { SectionHead } from "./ui";

// Brief A-06. PLACEHOLDER reviews (see the dictionaries): replace with real,
// consented client words before launch. No star ratings on purpose.
export default function Testimonials({ t }: { t: Dict["voices"] }) {
  const items = t.items;
  // Two rows, offset so the same review never sits above itself.
  const rowA = items;
  const rowB = [...items.slice(2), ...items.slice(0, 2)];

  return (
    <section className="grain relative isolate overflow-hidden bg-navy py-20 md:py-28">
      <div aria-hidden className="bg-grid-dark absolute inset-0 -z-10" />
      <div aria-hidden className="absolute left-1/2 top-0 -z-10 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-leaf/15 blur-[130px]" />

      <div className="mx-auto max-w-[1240px] px-6 md:px-10">
        <SectionHead tag={t.tag} title={t.title} tone="dark" />
      </div>

      <div className="marquee-wrap mt-14 grid gap-5 md:[mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <Row items={rowA} dur="52s" />
        <Row items={rowB} dur="60s" reverse />
      </div>
    </section>
  );
}

function Row({ items, dur, reverse }: { items: Dict["voices"]["items"]; dur: string; reverse?: boolean }) {
  // The list is doubled so the loop is seamless; the copy is hidden from screen readers.
  return (
    <div className="overflow-hidden">
      <ul
        className={`marquee flex w-max gap-5 ${reverse ? "marquee-rev" : ""}`}
        style={{ "--dur": dur } as CSSProperties}
      >
        {[...items, ...items].map((q, k) => (
          <li key={k} aria-hidden={k >= items.length ? true : undefined} className="w-[320px] shrink-0 md:w-[400px]">
            <Review q={q} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Review({ q }: { q: Dict["voices"]["items"][number] }) {
  const initials = q.name
    .split(/[\s&]+/)
    .filter((w) => w !== "और")
    .map((w) => w.replace(/[^\p{L}]/gu, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <figure className="group flex h-full flex-col rounded-[24px] bg-white p-6 transition-transform duration-500 hover:-translate-y-1.5 md:p-7">
      <Quotes size={28} weight="fill" className="text-leaf transition-transform duration-500 group-hover:-rotate-6" aria-hidden />
      <blockquote className="font-display mt-4 flex-1 text-[1.12rem] font-medium leading-[1.55] text-navy">
        <Marked text={q.quote} />
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        <span className="bg-brand grid size-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-navy">
          {initials}
        </span>
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold text-navy">{q.name}</span>
          <span className="mt-0.5 block text-[13px] text-navy/60">{q.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Renders **marked** words as highlights. */
function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-[6px] bg-[#ffe066] px-1 py-0.5 text-navy [box-decoration-break:clone]">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
