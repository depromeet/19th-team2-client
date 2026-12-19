import { DetailNav } from "@/components/DetailNav";
import { PageDots } from "@/components/PageDots";

/** 권한 → 앱 선택 → 시급 */
const STEPS = 3;

/** 온보딩 상단: 뒤로가기 + 단계 점 */
export function OnboardingHeader({ step }: { step: 0 | 1 | 2 }) {
  return (
    <>
      <DetailNav />
      <PageDots count={STEPS} index={step} />
    </>
  );
}
