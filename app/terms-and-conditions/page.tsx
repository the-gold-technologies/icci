import LegalPage, { legalMetadata } from "@/components/LegalPage";
import { LEGAL_PAGES } from "@/lib/legal";

const page = LEGAL_PAGES[1]; // terms-and-conditions

export const generateMetadata = () => legalMetadata(page);

export default function TermsPage() {
  return <LegalPage page={page} />;
}
