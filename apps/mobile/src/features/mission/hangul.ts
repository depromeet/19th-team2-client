const SYLLABLE_START = 0xac00;
const SYLLABLE_END = 0xd7a3;
const INITIALS = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const VOWELS = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
const FINALS = [
  "",
  "ㄱ",
  "ㄲ",
  "ㄳ",
  "ㄴ",
  "ㄵ",
  "ㄶ",
  "ㄷ",
  "ㄹ",
  "ㄺ",
  "ㄻ",
  "ㄼ",
  "ㄽ",
  "ㄾ",
  "ㄿ",
  "ㅀ",
  "ㅁ",
  "ㅂ",
  "ㅄ",
  "ㅅ",
  "ㅆ",
  "ㅇ",
  "ㅈ",
  "ㅊ",
  "ㅋ",
  "ㅌ",
  "ㅍ",
  "ㅎ",
];
// 키보드에서 두 번에 나눠 치는 겹모음·겹받침
const COMPOUND: Record<string, string> = {
  ㅘ: "ㅗㅏ",
  ㅙ: "ㅗㅐ",
  ㅚ: "ㅗㅣ",
  ㅝ: "ㅜㅓ",
  ㅞ: "ㅜㅔ",
  ㅟ: "ㅜㅣ",
  ㅢ: "ㅡㅣ",
  ㄳ: "ㄱㅅ",
  ㄵ: "ㄴㅈ",
  ㄶ: "ㄴㅎ",
  ㄺ: "ㄹㄱ",
  ㄻ: "ㄹㅁ",
  ㄼ: "ㄹㅂ",
  ㄽ: "ㄹㅅ",
  ㄾ: "ㄹㅌ",
  ㄿ: "ㄹㅍ",
  ㅀ: "ㄹㅎ",
  ㅄ: "ㅂㅅ",
};

/** 글자 하나를 키보드로 치는 자모 순서로 푼다. 한글이 아니면 그대로 */
function keystrokes(char: string): string {
  const code = char.codePointAt(0) ?? 0;
  const jamo =
    code >= SYLLABLE_START && code <= SYLLABLE_END
      ? `${INITIALS[Math.floor((code - SYLLABLE_START) / 588)]}${
          VOWELS[Math.floor(((code - SYLLABLE_START) % 588) / 28)]
        }${FINALS[(code - SYLLABLE_START) % 28]}`
      : char;
  return [...jamo].map((j) => COMPOUND[j] ?? j).join("");
}

/**
 * 한글을 조합하는 중이라 아직 틀렸다고 볼 수 없는 글자인지.
 * "짧" 대신 "짜"·"짤"처럼 덜 친 글자, 다음 글자의 첫소리가 받침으로 잠깐 붙은 "갈"(목표 "가로")도 맞는 중으로 본다.
 */
export function isComposingToward(typed: string, target: string, next = ""): boolean {
  if (typed === target) return true;
  const wanted = keystrokes(target) + (next ? (keystrokes(next)[0] ?? "") : "");
  return wanted.startsWith(keystrokes(typed));
}
