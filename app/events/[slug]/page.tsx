import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EventCard from "@/components/EventCard";
import JsonLd from "@/components/JsonLd";
import { container, Eyebrow } from "@/components/ui";
import { eventStartDate, getEvents, getPage, getSite } from "@/lib/content";
import { sanitizeHtml, withHeadingAnchors } from "@/lib/legal";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Download,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

type Props = { params: Promise<{ slug: string }> };

// Events are prerendered at build; ones published later render on first visit and are then cached.
export async function generateStaticParams() {
  return (await getEvents()).flatMap((e) => (e.slug ? [{ slug: e.slug }] : []));
}

/** Event SEO (Events › <event> › SEO). The event's title and description are used when those are left empty. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = (await getEvents()).find((e) => e.slug === slug);
  if (!event) return {};
  return buildMetadata({
    title: event.metaTitle || event.title,
    description: event.metaDescription || event.text,
    path: `/events/${slug}`,
    image: event.img,
  });
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params;
  const [events, page, site] = await Promise.all([getEvents(), getPage("events"), getSite()]);

  const event = events.find((e) => e.slug === slug);
  if (!event) notFound();

  const cover = event.img || page.sections.EventsHeroSection.image;
  const { html, headings } = withHeadingAnchors(sanitizeHtml(event.content || ""));
  // Site files download directly; CMS uploads (another domain) go through ./brochure to force a download
  const brochureHref =
    event.brochure &&
    (event.brochure.startsWith("/") ? event.brochure : `/events/${slug}/brochure`);
  const more = events.filter((e) => e.slug && e.slug !== slug && !e.isPast).slice(0, 2);
  const startDate = eventStartDate(event.date);
  const facts = [
    { icon: CalendarDays, label: "Date", value: event.date },
    { icon: Clock, label: "Time", value: event.time },
    { icon: MapPin, label: "Venue", value: event.location },
  ].filter((f) => f.value);
  const hasContact = event.contactName || event.contactPhone || event.contactEmail;

  return (
    <main>
      {startDate && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Event",
            name: event.title,
            description: event.text,
            startDate,
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            eventStatus: "https://schema.org/EventScheduled",
            location: { "@type": "Place", name: event.location, address: event.location },
            image: [cover.startsWith("/") ? absoluteUrl(cover) : cover],
            url: absoluteUrl(`/events/${slug}`),
            organizer: { "@type": "Organization", name: site.siteTitle, url: absoluteUrl("/") },
          }}
        />
      )}

      {/* ───────────── Event header ───────────── */}
      <section className="relative overflow-hidden text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cover}
          alt={(event.img && event.imgAlt) || ""}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a0f08]/90 via-[#1a0f08]/55 to-[#1a0f08]/35" />
        <div className={`${container} relative pt-40 pb-14 lg:pt-48 lg:pb-16`}>
          <Link
            href="/events"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-saffron"
          >
            <ArrowLeft
              className="h-4 w-4 transition group-hover:-translate-x-1"
              strokeWidth={2}
              aria-hidden
            />{" "}
            All events
          </Link>
          <p className="mt-6 text-xs">
            <span className="rounded-full bg-saffron px-2.5 py-1 font-semibold tracking-wide uppercase">
              {event.isPast ? "Past event" : "Upcoming event"}
            </span>
          </p>
          <h1 className="mt-4 max-w-4xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {event.title}
          </h1>
          {event.theme && (
            <p className="mt-5 text-lg text-white/85">
              Theme: <span className="font-semibold text-white">{event.theme}</span>
            </p>
          )}
          {/* On phones the date and venue card sits below the text, so repeat them here */}
          <p className="mt-4 text-sm leading-relaxed text-white/85 lg:hidden">
            {event.date} · {event.location}
          </p>
          {brochureHref && (
            <a
              href={brochureHref}
              download
              className="cta mt-7 inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 text-sm font-semibold text-white"
            >
              <Download className="h-4 w-4" strokeWidth={2.25} aria-hidden /> Download brochure
            </a>
          )}
        </div>
      </section>

      {/* ───────────── Details ───────────── */}
      <div className={`${container} grid gap-12 py-14 lg:grid-cols-[1fr_360px] lg:gap-16 lg:py-20`}>
        <article className="min-w-0">
          {event.text && <p className="text-xl leading-relaxed text-ink">{event.text}</p>}
          {html && <div className="legal-body mt-6" dangerouslySetInnerHTML={{ __html: html }} />}
        </article>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <dl className="space-y-5">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="grid grid-cols-[40px_1fr] gap-x-4">
                  <span className="row-span-2 grid h-10 w-10 place-items-center rounded-xl bg-saffron/10 text-saffron">
                    <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                  </span>
                  <dt className="text-xs font-semibold tracking-wide text-steel uppercase">
                    {label}
                  </dt>
                  <dd className="mt-0.5 leading-snug font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {event.link && (
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="cta mt-6 flex items-center justify-center gap-2 rounded-full bg-saffron px-6 py-3 text-sm font-semibold text-white"
              >
                {event.linkLabel || "More information"}
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
              </a>
            )}
          </div>

          {hasContact && (
            <div className="relative overflow-hidden rounded-2xl bg-ink p-6 text-white">
              <span className="tricolor absolute inset-x-0 top-0 h-1" />
              <h2 className="text-lg font-semibold">{event.contactTitle || "Contact"}</h2>
              {event.contactName && <p className="mt-4 font-semibold">{event.contactName}</p>}
              {event.contactRole && <p className="text-sm text-white/70">{event.contactRole}</p>}
              <div className="mt-4 space-y-3 text-sm font-medium">
                {event.contactPhone && (
                  <a
                    href={`tel:${event.contactPhone.replace(/[^\d+]/g, "")}`}
                    className="flex items-center gap-3 hover:text-saffron"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-saffron" strokeWidth={2} aria-hidden />{" "}
                    {event.contactPhone}
                  </a>
                )}
                {event.contactEmail && (
                  <a
                    href={`mailto:${event.contactEmail}`}
                    className="flex items-center gap-3 break-all hover:text-saffron"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-saffron" strokeWidth={2} aria-hidden />{" "}
                    {event.contactEmail}
                  </a>
                )}
              </div>
            </div>
          )}

          {(headings.length > 1 || brochureHref) && (
            <div className="hidden rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-28 lg:block">
              {headings.length > 1 && (
                <nav aria-label="On this page">
                  <p className="text-xs font-semibold tracking-wide text-steel uppercase">
                    On this page
                  </p>
                  <ol className="mt-4 space-y-2 border-l border-zinc-200 text-sm">
                    {headings.map((h) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="-ml-px block border-l border-transparent pl-4 text-steel hover:border-saffron hover:text-saffron"
                        >
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              {brochureHref && (
                <a
                  href={brochureHref}
                  download
                  className={`inline-flex items-center gap-2 text-sm font-semibold text-saffron hover:text-india-green ${headings.length > 1 ? "mt-6" : ""}`}
                >
                  <Download className="h-4 w-4" strokeWidth={2.25} aria-hidden /> Download brochure
                </a>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* ───────────── Other upcoming events ───────────── */}
      {more.length > 0 && (
        <section className="border-t border-zinc-200 bg-concrete py-14 lg:py-16">
          <div className={container}>
            <Eyebrow>Events</Eyebrow>
            <h2 className="mt-4 text-2xl font-bold text-ink">More upcoming events</h2>
            <div className="mt-6 grid gap-4">
              {more.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  fallbackImage={page.sections.EventsHeroSection.image}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
