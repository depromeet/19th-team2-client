import { tokens } from "@team2/shared";
import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const names = (obj: object) => Object.keys(obj);

// 디자인 토큰 이름을 알려주지 않으면 text-title5_b_16(글자 스타일)과 text-fg-*(글자 색)을
// 같은 그룹으로 보고 앞의 것을 지운다.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: names({ ...tokens.color, ...tokens.palette }),
      text: names(tokens.typography),
      "font-weight": names(tokens.font.weight),
      radius: names(tokens.radius),
      shadow: names(tokens.shadow),
      spacing: names(tokens.spacing).filter((name) => Number.isNaN(Number(name))),
    },
  },
});

/** 조건부 className을 합치고, 충돌하는 Tailwind 클래스는 뒤의 것을 남긴다. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
