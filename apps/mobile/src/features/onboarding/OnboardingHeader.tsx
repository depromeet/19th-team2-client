import { type Href, router } from "expo-router";
import { DetailNav } from "@/components/DetailNav";
import { PageDots } from "@/components/PageDots";

/** 권한 → 앱 선택 → 시급 */
const STEPS = 3;

/** 이전 단계로. 앱을 다시 켜 중간 단계부터 이어서 하면 뒤에 쌓인 화면이 없다 */
export const backTo = (previous: Href) => () =>
  router.canGoBack() ? router.back() : router.replace(previous);

/** 온보딩 상단: 뒤로가기 + 단계 막대 */
export function OnboardingHeader({ step, previous }: { step: 0 | 1 | 2; previous: Href }) {
  return (
    <>
      <DetailNav onBack={backTo(previous)} />
      <PageDots count={STEPS} index={step} />
    </>
  );
}
