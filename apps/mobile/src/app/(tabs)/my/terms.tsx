import { DocumentScreen } from "@/features/my/DocumentScreen";
import { Dropdown } from "@/features/my/Dropdown";
import { terms } from "@/features/my/legal";

/** 10 이용약관. 시행일이 하나뿐이라 드롭다운은 펼치지 않는다 */
export default function TermsScreen() {
  return (
    <DocumentScreen
      navTitle="이용약관"
      title={terms.title}
      selector={<Dropdown title={terms.effectiveDate} open={false} />}
      body={terms.body}
    />
  );
}
