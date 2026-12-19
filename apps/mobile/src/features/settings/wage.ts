const MAX_WAGE = 100_000;

/** 시급 입력 오류 문구. 문제가 없거나 아직 비어 있으면 null */
export function wageError(input: string): string | null {
  if (input === "") return null;
  const wage = Number(input);
  if (wage < 1) return "1원 이상 입력해 주세요.";
  if (wage > MAX_WAGE) return "최대 100,000원까지 입력할 수 있습니다.";
  return null;
}
