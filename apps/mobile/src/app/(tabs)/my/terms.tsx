import { DocumentScreen } from "@/features/my/DocumentScreen";
import { terms } from "@/features/my/legal";

/** 이용약관 */
export default function TermsScreen() {
  return <DocumentScreen title="이용약관" effectiveDate={terms.effectiveDate} body={terms.body} />;
}
