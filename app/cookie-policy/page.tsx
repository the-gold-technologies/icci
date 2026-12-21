import LegalPage, { legalMetadata } from "@/components/LegalPage";
import { LEGAL_PAGES } from "@/lib/legal";

const page = LEGAL_PAGES[2]; // cookie-policy

export const generateMetadata = () => legalMetadata(page);

export default function CookiePolicyPage() {
  return <LegalPage page={page} />;
}
