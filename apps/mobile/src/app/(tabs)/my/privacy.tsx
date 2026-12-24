import { DocumentScreen } from "@/features/my/DocumentScreen";
import { privacy } from "@/features/my/legal";

/** 개인정보처리방침 */
export default function PrivacyScreen() {
  return (
    <DocumentScreen
      title="개인정보처리방침"
      effectiveDate={privacy.effectiveDate}
      body={privacy.body}
    />
  );
}
