"use client";

import { useEffect, useState, type ReactNode } from "react";
import { afterSplash, delay } from "./ui";
import { ArrowRight, ChevronRight } from "lucide-react";

const INTERVAL = 6000;
const FIELD_INTERVAL = 3000;

type Photo = { image: string; imageAlt: string };

/** Home › Hero section as saved in the CMS (the headline copy is rendered by the page as `children`). */
export type HeroSlides = {
  slides: (Photo & { tag: string; title: string; text: string })[];
  fields: (Photo & { label: string })[];
  fieldsLabel: string;
  trustPoints: string[];
  membersValue: string;
  membersLabel: string;
  membersCtaLabel: string;
  membersCtaLink: string;
};

// Full-bleed photo slider. The hero copy is passed in and sits bottom-left;
// the side panel (trust points, members card, sliding "we represent" card) sits bottom-right.
export default function HeroCarousel({
  children,
  hero,
}: {
  children: ReactNode;
  hero: HeroSlides;
}) {
  const list = hero.slides;
  const fList = hero.fields;
  const [active, setActive] = useState(0);
  const count = Math.max(list.length, 1);
  const [field, setField] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setActive((i) => (i + 1) % count), INTERVAL);
    return () => clearTimeout(id);
  }, [active, count]);

  useEffect(() => {
    if (fList.length === 0) return;
    const id = setTimeout(() => setField((i) => (i + 1) % fList.length), FIELD_INTERVAL);
    return () => clearTimeout(id);
  }, [field, fList.length]);

  return (
    <div
      className="relative flex min-h-[680px] overflow-hidden bg-zinc-300 text-white lg:min-h-svh"
      aria-roledescription="carousel"
      aria-label="Construction across India"
    >
      {/* On load the photo eases in from a slight zoom as the splash curtain lifts */}
      <div
        className="enter-settle absolute inset-0"
        style={delay("calc(var(--after-splash) * 0.8)")}
      >
        {list.map((s, i) => (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === active ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== active}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.image}
              alt={s.imageAlt}
              loading={i === 0 ? "eager" : "lazy"}
              className={`h-full w-full object-cover transition-transform ease-out ${i === active ? "scale-110 duration-[7000ms]" : "scale-100 duration-0"}`}
            />
          </div>
        ))}
      </div>

      {/* Shade only where the copy sits (left + bottom); the rest of the photo stays clear */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#1a0f08]/80 via-[#1a0f08]/35 to-transparent" />
      {/* Top fade so the transparent navbar stays legible on any photo */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#1a0f08]/70 via-[#1a0f08]/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#1a0f08]/85 via-[#1a0f08]/30 to-transparent" />
      <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-l from-[#1a0f08]/60 via-[#1a0f08]/25 to-transparent [mask-image:linear-gradient(to_left,black_35%,transparent)] backdrop-blur-[3px] lg:block" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col justify-end gap-10 px-4 pt-32 pb-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:pb-14">
        <div className="max-w-2xl [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]">{children}</div>

        <div
          className="enter relative flex w-full flex-col gap-5 lg:w-auto lg:items-end"
          style={afterSplash(550)}
        >
          <ul className="hidden space-y-1.5 text-right text-sm font-medium text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.6)] lg:block">
            {hero.trustPoints.map((t, i) => (
              <li key={i} className="flex items-center justify-end gap-2">
                {t}
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0 text-saffron"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path d="M5 12l5 5L19 7" />
                </svg>
              </li>
            ))}
          </ul>

          <div className="hidden items-stretch gap-4 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md lg:flex">
            <div className="flex flex-col justify-between py-1 pr-2 pl-2">
              <div>
                <p className="text-3xl leading-none font-bold">{hero.membersValue}</p>
                <p className="mt-1.5 text-xs text-white/75">{hero.membersLabel}</p>
                <span className="tricolor mt-3 block h-1 w-12 rounded-full" />
              </div>
              <a
                href={hero.membersCtaLink}
                className="group mt-4 flex items-center gap-1.5 text-sm font-semibold text-white transition hover:text-saffron"
              >
                {hero.membersCtaLabel}
                <ArrowRight
                  className="h-4 w-4 transition group-hover:translate-x-1"
                  strokeWidth={2.25}
                  aria-hidden
                />
              </a>
            </div>

            <div
              className="relative h-32 w-48 overflow-hidden rounded-xl"
              aria-label="Who we represent"
            >
              {fList.map((f, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={f.image}
                  alt={f.imageAlt}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === field ? "opacity-100" : "opacity-0"}`}
                />
              ))}
              <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <button
                onClick={() => setField((i) => (i + 1) % Math.max(fList.length, 1))}
                aria-label="Next field"
                className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-saffron text-white transition hover:scale-110"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.5} aria-hidden />
              </button>
              <span className="absolute inset-x-3 bottom-2.5">
                <span className="block text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                  {hero.fieldsLabel}
                </span>
                <span
                  key={field}
                  className="block animate-[rise_0.5s_ease-out_both] truncate text-sm font-semibold"
                >
                  {fList[field]?.label}
                </span>
              </span>
              <span className="absolute top-3 left-3 flex gap-1">
                {fList.map((_, i) => (
                  <span
                    key={i}
                    className={`h-1 rounded-full transition-all ${i === field ? "w-4 bg-white" : "w-1.5 bg-white/50"}`}
                  />
                ))}
              </span>
            </div>
          </div>

          <div className="flex gap-2 lg:absolute lg:right-0 lg:-bottom-7">
            {list.map((s, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                aria-label={`Show slide ${i + 1}: ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-8 bg-saffron" : "w-4 bg-white/40 hover:bg-white/70"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
