import { readFileSync } from "node:fs";
import { join } from "node:path";
import { tokens } from "@team2/shared";

// 앱은 @team2/shared 토큰을, 웹은 globals.css @theme을 쓰므로 두 값이 같은지 확인한다.
// 포맷터가 색 코드를 소문자로 바꾸고 긴 값을 줄바꿈하므로 대소문자·공백 차이는 무시한다.
const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ");
const css = normalize(readFileSync(join(__dirname, "globals.css"), "utf8"));
const expectDeclared = (declaration: string) => expect(css).toContain(normalize(declaration));

describe("globals.css 디자인 토큰", () => {
  it.each(Object.entries({ ...tokens.color, ...tokens.palette }))(
    "--color-%s가 shared 토큰과 같다",
    (name, value) => {
      expectDeclared(`--color-${name}: ${value};`);
    },
  );

  it.each(Object.entries(tokens.typography))("--text-%s가 shared 토큰과 같다", (name, style) => {
    expectDeclared(`--text-${name}: ${style.fontSize}px;`);
    expectDeclared(`--text-${name}--line-height: ${style.lineHeight}px;`);
    expectDeclared(`--text-${name}--letter-spacing: ${style.letterSpacing}px;`);
    expectDeclared(`--text-${name}--font-weight: ${style.fontWeight};`);
  });

  it.each(Object.entries(tokens.font.weight))(
    "--font-weight-%s가 shared 토큰과 같다",
    (name, value) => {
      expectDeclared(`--font-weight-${name}: ${value};`);
    },
  );

  it.each(Object.entries(tokens.radius))("--radius-%s가 shared 토큰과 같다", (name, value) => {
    expectDeclared(`--radius-${name}: ${value}px;`);
  });

  it("숫자 간격은 --spacing 1px 배수로 쓴다", () => {
    expectDeclared("--spacing: 1px;");
  });

  it.each(Object.entries(tokens.spacing).filter(([name]) => Number.isNaN(Number(name))))(
    "--spacing-%s가 shared 토큰과 같다",
    (name, value) => {
      expectDeclared(`--spacing-${name}: ${value}px;`);
    },
  );

  it.each(Object.entries(tokens.shadow))("--shadow-%s가 shared 토큰과 같다", (name, value) => {
    expectDeclared(`--shadow-${name}: ${value};`);
  });
});
