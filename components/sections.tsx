// Content blocks shared by the home page (short versions) and the full inner pages.
// Every block renders exactly the CMS data it is given; there are no built-in lists.
import Link from "next/link";
import type { CSSProperties } from "react";
import { MembershipForm, type FormCopy } from "./Forms";
import { delay, SectionHead } from "./ui";
import type { Person } from "@/lib/content";
import { ArrowRight, Download, FileText, BookOpen } from "lucide-react";

export type Card = { title: string; text: string };

/** Small "go to the full page" link placed beside a section heading on the home page. */
export function MoreLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 text-sm font-semibold text-saffron hover:text-india-green"
    >
      {children}
      <ArrowRight
        className="h-4 w-4 transition group-hover:translate-x-1"
        strokeWidth={2}
        aria-hidden
      />
    </Link>
  );
}

export function ObjectivesGrid({ items }: { items: Card[] }) {
  return (
    <div className="grid gap-px overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-200 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((o, i) => (
        <div key={i} data-reveal style={delay(`${i * 80}ms`)} className="bg-white p-8">
          <span className="text-sm font-bold text-saffron">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-3 text-lg font-semibold text-ink">{o.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-steel">{o.text}</p>
        </div>
      ))}
    </div>
  );
}

export function InitiativesGrid({ items }: { items: (Card & { tag: string })[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {items.map((p, i) => (
        <div
          key={i}
          data-reveal
          style={delay(`${i * 100}ms`)}
          className="group rounded-2xl border border-zinc-200 bg-white p-8 transition hover:border-saffron hover:shadow-lg"
        >
          <div className="flex items-start justify-between">
            <h3 className="text-xl font-semibold">{p.title}</h3>
            <span className="text-4xl font-bold text-zinc-200 transition group-hover:text-saffron">
              {p.tag}
            </span>
          </div>
          <p className="mt-4 leading-relaxed text-steel">{p.text}</p>
        </div>
      ))}
    </div>
  );
}

/** "Who we represent" list (home + Initiatives; edited under Initiatives › Who We Represent). */
export function StakeholderList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((s, i) => (
        <li
          key={i}
          data-reveal
          style={delay(`${i * 60}ms`)}
          className="flex items-center gap-4 rounded-xl border border-zinc-200 px-5 py-4 font-medium text-ink"
        >
          <span
            className={`h-8 w-1.5 rounded-full ${["bg-saffron", "bg-zinc-500", "bg-india-green"][i % 3]}`}
          />
          {s}
        </li>
      ))}
    </ul>
  );
}

/**
 * Portrait, or the person's initials when the CMS has no photo. Fills its (relative) parent.
 * Whatever the frame's shape, the face is centred in it using the CMS face position (.face-photo in globals.css).
 */
export function PersonPhoto({ person, className = "" }: { person: Person; className?: string }) {
  if (person.photo) {
    return (
      <div className={`face-frame absolute inset-0 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={person.photo}
          alt={person.photoAlt || person.name}
          loading="lazy"
          className="face-photo h-full w-full"
          style={{ "--fx": person.faceX, "--fy": person.faceY } as CSSProperties}
        />
      </div>
    );
  }
  const initials = person.name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <div
      className={`absolute inset-0 grid place-items-center bg-gradient-to-b from-concrete to-zinc-200 ${className}`}
      aria-hidden
    >
      <span className="text-4xl font-bold tracking-wide text-zinc-400">{initials}</span>
    </div>
  );
}

/** National office bearers (home + About). Each card opens that person's full profile on /leadership. */
export function LeadersGrid({ leaders }: { leaders: Person[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7 lg:gap-5">
      {leaders.map((p, i) => (
        <Link
          key={p.slug}
          href={`/leadership#${p.slug}`}
          data-reveal
          style={delay(`${i * 80}ms`)}
          className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-saffron hover:shadow-xl"
        >
          <div className="relative aspect-square overflow-hidden bg-zinc-100">
            <PersonPhoto person={p} className="transition duration-500 group-hover:scale-105" />
          </div>
          <div className="flex flex-1 flex-col items-center justify-center px-3 py-4 text-center">
            <p className="text-[10px] font-semibold tracking-[0.12em] text-saffron uppercase">
              {p.role.replace(/^National /, "")}
            </p>
            <h3 className="mt-1 text-[15px] leading-snug font-semibold text-ink group-hover:text-saffron">
              {p.name}
            </h3>
          </div>
          <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-saffron transition duration-300 group-hover:scale-x-100" />
        </Link>
      ))}
    </div>
  );
}

export function ChaptersGrid({
  items,
}: {
  items: { state: string; head: string; contact: string }[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((c, i) => (
        <div
          key={i}
          data-reveal
          style={delay(`${(i % 4) * 80}ms`)}
          className="rounded-2xl border border-zinc-200 bg-white p-6"
        >
          <span
            className={`block h-1 w-10 rounded-full ${["bg-saffron", "bg-zinc-500", "bg-india-green"][i % 3]}`}
          />
          <h3 className="mt-4 text-lg font-semibold text-ink">{c.state}</h3>
          <p className="mt-1 text-sm text-steel">{c.head}</p>
          <p className="text-sm text-steel">{c.contact}</p>
        </div>
      ))}
    </div>
  );
}

/** Membership › Categories section as saved in the CMS (also shown on the home page). */
export type Category = Card & { fee?: string; billing?: string };
export type CategoriesCopy = {
  categories: Category[];
  /** Fee terms under the cards (GST, one-time vs annual). */
  footnote?: string;
  fallbackTitle: string;
  fallbackCtaLabel: string;
  fallbackCtaLink: string;
};

const tierAccent = ["bg-saffron", "bg-zinc-500", "bg-india-green"];

/** Membership tiers with their fees; the first (highest) tier is shown in dark ink. */
export function CategoriesGrid({ copy }: { copy: CategoriesCopy }) {
  const items = copy.categories;
  const hasCta = !!copy.fallbackCtaLabel && !!copy.fallbackCtaLink;
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {items.map((c, i) => {
          const featured = i === 0;
          return (
            <article
              key={i}
              data-reveal
              style={delay(`${i * 80}ms`)}
              className={`relative flex flex-col overflow-hidden rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg lg:p-7 ${
                featured ? "bg-ink text-white" : "border border-zinc-200 bg-white text-ink"
              }`}
            >
              <span
                className={`absolute inset-x-0 top-0 h-1 ${tierAccent[i % tierAccent.length]}`}
                aria-hidden
              />
              <p className="text-xs font-bold text-saffron">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-xl font-bold tracking-tight">{c.title}</h3>
              {c.fee && (
                <p className="mt-6 text-[1.75rem] leading-none font-bold tracking-tight">{c.fee}</p>
              )}
              {c.billing && (
                <p
                  className={`mt-2 text-[11px] font-semibold tracking-[0.1em] uppercase ${featured ? "text-white/60" : "text-steel"}`}
                >
                  {c.billing}
                </p>
              )}
              {c.text && (
                <p
                  className={`mt-6 border-t pt-5 text-sm leading-relaxed ${featured ? "border-white/15 text-white/75" : "border-zinc-200 text-steel"}`}
                >
                  {c.text}
                </p>
              )}
            </article>
          );
        })}
      </div>
      {(copy.footnote || hasCta) && (
        <div
          data-reveal
          className="mt-6 flex flex-col gap-4 rounded-2xl border border-dashed border-zinc-300 px-6 py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
        >
          {copy.footnote && (
            <p className="max-w-3xl text-sm leading-relaxed text-steel">{copy.footnote}</p>
          )}
          {hasCta && (
            <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
              {copy.fallbackTitle && (
                <span className="text-sm font-semibold text-ink">{copy.fallbackTitle}</span>
              )}
              <a
                href={copy.fallbackCtaLink}
                className="inline-flex items-center gap-1.5 rounded-full bg-saffron px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-india-green"
              >
                {copy.fallbackCtaLabel}{" "}
                <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function BenefitsList({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((b, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-steel">
          <svg
            viewBox="0 0 24 24"
            className="mt-0.5 h-4 w-4 shrink-0 text-india-green"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            aria-hidden
          >
            <path d="M5 12l5 5L19 7" />
          </svg>
          {b}
        </li>
      ))}
    </ul>
  );
}

/** Membership › Membership Enquiry section as saved in the CMS (also shown on the home page). */
export type EnquiryCopy = FormCopy & {
  tagline: string;
  headline: string;
  intro: string;
  eligibilityTitle: string;
  eligibilityText: string;
  formTitle: string;
  /** Optional "download the paper form" box under Eligibility. Older CMS data lacks these, so defaults apply. */
  downloadTitle?: string;
  downloadText?: string;
  downloadLabel?: string;
  downloadFile?: string;
};

const DEFAULT_FORM_PDF = "/forms/ICCI_Membership_Application_Form.pdf";

/** Box linking to the printable membership application form (PDF). */
function ApplicationFormDownload({ copy }: { copy: EnquiryCopy }) {
  const file = copy.downloadFile?.trim() || DEFAULT_FORM_PDF;
  const title = copy.downloadTitle?.trim() || "Membership Application Form";
  const text =
    copy.downloadText?.trim() ||
    "Prefer to apply on paper? Download the application form, fill in all mandatory fields and send it to the ICCI Secretariat with the required documents.";
  const label = copy.downloadLabel?.trim() || "Download Form (PDF)";
  return (
    <div
      className="mt-5 rounded-2xl border border-zinc-200 bg-white p-6"
      data-reveal
      style={delay("160ms")}
    >
      <div className="flex items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-saffron/10 text-saffron">
          <FileText className="h-5 w-5" strokeWidth={2} aria-hidden />
        </span>
        <div>
          <h3 className="font-semibold text-ink">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-steel">{text}</p>
          <a
            href={file}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-saffron px-5 py-2.5 text-sm font-semibold text-saffron transition hover:bg-saffron hover:text-white"
          >
            <Download className="h-4 w-4" strokeWidth={2} aria-hidden />
            {label}
          </a>
        </div>
      </div>
    </div>
  );
}

/** Eligibility + enquiry form. Anchor `#join` is what every "Become a Member" button targets. */
export function MembershipEnquiry({
  copy,
  categories,
  email,
}: {
  copy: EnquiryCopy;
  categories: Card[];
  email: string | null;
}) {
  return (
    <div id="join" className="grid scroll-mt-28 gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
      <div>
        <SectionHead eyebrow={copy.tagline} title={copy.headline} intro={copy.intro} />
        <div
          className="mt-8 rounded-2xl border border-zinc-200 bg-concrete p-6"
          data-reveal
          style={delay("120ms")}
        >
          <h3 className="font-semibold text-ink">{copy.eligibilityTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed text-steel">{copy.eligibilityText}</p>
        </div>
        <ApplicationFormDownload copy={copy} />
      </div>
      <div
        className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm lg:p-10"
        data-reveal
        style={delay("200ms")}
      >
        <h3 className="mb-8 text-2xl font-bold text-ink">{copy.formTitle}</h3>
        <MembershipForm copy={copy} categories={categories.map((c) => c.title)} email={email} />
      </div>
    </div>
  );
}

/** About › Brochure CTA as saved in the CMS. Older CMS data lacks this section, so defaults apply. */
export type BrochureCopy = Partial<{
  tagline: string;
  headline: string;
  text: string;
  buttonLabel: string;
  file: string;
  meta: string;
}>;

const DEFAULT_BROCHURE_PDF = "/forms/ICCI_Brochure.pdf";

/** Full-width call to action for downloading the ICCI brochure. */
export function BrochureCta({ copy = {} }: { copy?: BrochureCopy }) {
  const pick = (v: string | undefined, d: string) => v?.trim() || d;
  const tagline = pick(copy.tagline, "ICCI Brochure");
  const headline = pick(copy.headline, "Everything about ICCI, in one brochure");
  const text = pick(
    copy.text,
    "Who we are, our seven commitments, key initiatives, the industries we represent, our Code of Ethics, membership categories and how to join. Download it, read it offline and share it with your team.",
  );
  const label = pick(copy.buttonLabel, "Download Brochure");
  const meta = pick(copy.meta, "PDF · 8 pages");
  const file = pick(copy.file, DEFAULT_BROCHURE_PDF);

  return (
    <div
      className="relative overflow-hidden rounded-3xl bg-charcoal px-8 py-12 text-white sm:px-12 lg:px-16 lg:py-16"
      data-reveal
    >
      <div className="hatch absolute inset-0 opacity-40" />
      <div className="relative grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-saffron uppercase">
            <span className="tricolor inline-block h-1 w-8 rounded-full" />
            {tagline}
          </p>
          <h2 className="mt-5 text-3xl leading-tight font-bold sm:text-4xl">{headline}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-white/75">{text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href={file}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 font-semibold text-white shadow-lg shadow-saffron/25 transition hover:-translate-y-0.5 hover:bg-white hover:text-saffron"
            >
              <Download className="h-5 w-5" strokeWidth={2} aria-hidden />
              {label}
            </a>
            <span className="inline-flex items-center gap-2 text-sm text-white/60">
              <FileText className="h-4 w-4" strokeWidth={2} aria-hidden />
              {meta}
            </span>
          </div>
        </div>

        {/* Brochure cover, drawn in CSS */}
        <a
          href={file}
          download
          target="_blank"
          rel="noopener noreferrer"
          aria-hidden
          tabIndex={-1}
          className="group mx-auto hidden w-full max-w-[260px] lg:block"
        >
          <div className="relative aspect-[210/297] rotate-3 rounded-lg bg-[#13213f] p-6 shadow-2xl ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:rotate-0">
            <div className="absolute inset-y-6 left-4 w-px bg-[#c9a14a]/70" />
            <BookOpen className="h-7 w-7 text-[#c9a14a]" strokeWidth={1.5} aria-hidden />
            <div className="absolute inset-x-6 bottom-8">
              <span className="block h-0.5 w-10 bg-[#c9a14a]" />
              <p className="mt-3 text-lg leading-tight font-light">The unified voice of</p>
              <p className="text-lg leading-tight font-bold">India&apos;s construction</p>
              <p className="text-lg leading-tight font-bold text-[#c9a14a]">industry.</p>
              <p className="mt-4 text-[9px] tracking-[0.25em] text-white/50 uppercase">
                Collaborate · Innovate · Transform
              </p>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
