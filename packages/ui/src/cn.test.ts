import { cn } from "./cn";

describe("cn", () => {
  it("falsy 값을 제외하고 합친다", () => {
    expect(cn("a", false, null, undefined, "b")).toBe("a b");
  });

  it("충돌하는 Tailwind 클래스는 뒤의 것을 남긴다", () => {
    expect(cn("p-8 text-body6_r_14", "p-16")).toBe("text-body6_r_14 p-16");
  });

  it("글자 스타일과 글자 색은 서로 지우지 않는다", () => {
    expect(cn("text-title5_b_16 text-fg-neutral-primary")).toBe(
      "text-title5_b_16 text-fg-neutral-primary",
    );
  });

  it("같은 종류의 디자인 토큰끼리는 뒤의 것을 남긴다", () => {
    expect(
      cn(
        "rounded-16 bg-bg-brand-solid text-title5_b_16",
        "rounded-pill bg-bg-dimmer text-body6_r_14",
      ),
    ).toBe("rounded-pill bg-bg-dimmer text-body6_r_14");
    expect(cn("px-side-margin", "px-16")).toBe("px-16");
  });
});
