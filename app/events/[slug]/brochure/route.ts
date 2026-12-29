import { getEvents } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/**
 * Downloads an event's brochure (Events › <event> › Event Brochure). Browsers ignore <a download> for files
 * on another domain (the CMS stores uploads on Cloudinary), so the PDF is passed through as an attachment.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brochure = (await getEvents()).find((e) => e.slug === slug)?.brochure;
  if (!brochure) return new Response("Not found", { status: 404 });
  // Files bundled with the website (/forms/…) are served by the site itself
  if (brochure.startsWith("/")) return Response.redirect(absoluteUrl(brochure), 302);

  const file = await fetch(brochure, { cache: "no-store" }).catch(() => null);
  if (!file?.ok) return new Response("The brochure is not available right now.", { status: 502 });
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${slug}-brochure.pdf"`,
  });
  const size = file.headers.get("content-length");
  if (size && !file.headers.get("content-encoding")) headers.set("Content-Length", size);
  return new Response(file.body, { headers });
}
