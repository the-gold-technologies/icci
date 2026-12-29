import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { afterSplash, container, Heading } from "./ui";
import { getPage, getSite } from "@/lib/content";
import { headingTag, pageMetadata } from "@/lib/seo";
import { LEGAL_PAGES, sanitizeHtml, withHeadingAnchors, type LegalPageInfo } from "@/lib/legal";

export const legalMetadata = (page: LegalPageInfo) => pageMetadata(page.slug, page.path);

/**
 * Privacy Policy / Terms & Conditions / Cookie Policy. Content comes from the CMS (Pages › <page> ›
 * LegalContentSection); the "Contact Us" block uses the global contact details (SEO › Global).
 */
export default async function LegalPage({ page: info }: { page: LegalPageInfo }) {
  const [page, site] = await Promise.all([getPage(info.slug), getSite()]);
  const s = page.sections.LegalContentSection ?? {};
  const title: string = s.title || info.label;
  const { html, headings } = withHeadingAnchors(sanitizeHtml(s.body || ""));

  const contact = [
    { label: "Address", value: site.address },
    {
      label: "Phone",
      value: site.phone,
      href: site.phone ? `tel:${site.phone.replace(/\s/g, "")}` : undefined,
    },
    { label: "Email", value: site.email, href: site.email ? `mailto:${site.email}` : undefined },
  ].filter((r) => r.value);

  return (
    <main>
      <JsonLd data={page.seo?.schema} />
      <section className="hatch relative overflow-hidden bg-charcoal text-white">
        <div className={`${container} relative pt-40 pb-14 lg:pt-48 lg:pb-16`}>
          {s.tagline && (
            <p
              className="enter flex items-center gap-3 text-xs font-semibold tracking-[0.2em] text-white/85 uppercase"
              style={afterSplash(150)}
            >
              <span
                className="enter-draw tricolor inline-block h-1 w-8 rounded-full"
                style={afterSplash(300)}
              />
              {s.tagline}
            </p>
          )}
          <Heading
            as={headingTag(page.seo?.headingOptions)}
            className="enter mt-5 text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl"
            style={afterSplash(300)}
          >
            {title}
          </Heading>
          {s.lastUpdated && (
            <p className="enter mt-4 text-sm text-white/70" style={afterSplash(400)}>
              Last updated: {s.lastUpdated}
            </p>
          )}
        </div>
      </section>

      <section className="bg-white py-14 text-ink lg:py-20">
        <div className={`${container} grid gap-12 lg:grid-cols-[16rem_1fr]`}>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold tracking-wide text-steel uppercase">On this page</p>
            <ol className="mt-4 space-y-2 border-l border-zinc-200 text-sm">
              {[...headings, { id: "contact-us", text: "Contact Us" }].map((h) => (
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
            <p className="mt-8 text-xs font-semibold tracking-wide text-steel uppercase">Related</p>
            <ul className="mt-3 space-y-2 text-sm">
              {LEGAL_PAGES.filter((l) => l.slug !== info.slug).map((l) => (
                <li key={l.path}>
                  <Link href={l.path} className="text-ink/80 hover:text-saffron">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          <article className="max-w-3xl space-y-10">
            <div className="legal-body" dangerouslySetInnerHTML={{ __html: html }} />

            <section id="contact-us" className="space-y-4 leading-relaxed text-steel">
              <h2 className="text-2xl font-bold tracking-tight text-ink">Contact Us</h2>
              <p>
                If you have any questions about this {title}, or wish to exercise your rights, you
                can contact us:
              </p>
              <div className="space-y-4 rounded-2xl bg-cream p-6">
                {contact.map((r) => (
                  <div key={r.label} className="border-l-2 border-saffron pl-4">
                    <p className="text-xs font-semibold tracking-wide text-steel uppercase">
                      {r.label}
                    </p>
                    {r.href ? (
                      <a href={r.href} className="mt-1 block text-ink hover:text-saffron">
                        {r.value}
                      </a>
                    ) : (
                      <p className="mt-1 text-ink">{r.value}</p>
                    )}
                  </div>
                ))}
                <p className="text-sm">
                  Or use the{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-saffron hover:text-india-green"
                  >
                    contact form
                  </Link>
                  .
                </p>
              </div>
            </section>
          </article>
        </div>
      </section>
    </main>
  );
}
