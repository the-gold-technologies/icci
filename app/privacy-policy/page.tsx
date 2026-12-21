import LegalPage, { legalMetadata } from "@/components/LegalPage";
import { LEGAL_PAGES } from "@/lib/legal";

const page = LEGAL_PAGES[0]; // privacy-policy

export const generateMetadata = () => legalMetadata(page);

export default function PrivacyPolicyPage() {
  return <LegalPage page={page} />;
}
