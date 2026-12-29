import Link from "next/link";
import type { CSSProperties } from "react";
import type { Event } from "@/lib/content";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";

/** Event in a list. Links to /events/<slug>; events saved without a slug render as a plain card.
 * `fallbackImage` is used when the event has no photo of its own. */
export default function EventCard({
  event,
  fallbackImage,
  style,
}: {
  event: Event;
  fallbackImage?: string;
  style?: CSSProperties;
}) {
  const image = event.img || fallbackImage;
  const card = `group grid overflow-hidden rounded-2xl border border-zinc-200 bg-white ${image ? "md:grid-cols-[320px_1fr]" : ""}`;
  const content = (
    <>
      {image && (
        <div className="relative aspect-[16/10] overflow-hidden bg-zinc-200 md:aspect-auto md:min-h-56">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={(event.img && event.imgAlt) || ""}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex flex-col p-6 lg:p-8">
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          <span className="inline-flex items-center gap-1.5 font-semibold text-saffron">
            <CalendarDays className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden /> {event.date}
          </span>
          <span className="inline-flex items-center gap-1.5 text-steel">
            <MapPin className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden /> {event.location}
          </span>
        </div>
        <h3
          className={`mt-3 text-xl leading-snug font-semibold text-ink ${event.slug ? "group-hover:text-saffron" : ""}`}
        >
          {event.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-steel">{event.text}</p>
        {event.slug && (
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink">
            View event details{" "}
            <ArrowRight
              className="h-4 w-4 transition group-hover:translate-x-1"
              strokeWidth={2}
              aria-hidden
            />
          </span>
        )}
      </div>
    </>
  );

  return event.slug ? (
    <Link
      href={`/events/${event.slug}`}
      data-reveal
      style={style}
      className={`${card} transition hover:border-saffron hover:shadow-lg`}
    >
      {content}
    </Link>
  ) : (
    <article data-reveal style={style} className={card}>
      {content}
    </article>
  );
}
