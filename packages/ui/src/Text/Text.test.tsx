import { render, screen } from "@testing-library/react";
import { Text } from "./Text";

describe("Text (web)", () => {
  it("variant와 color를 디자인 토큰 클래스로 바꾼다", () => {
    render(
      <Text variant="title5_b_16" color="fg-neutral-tertiary">
        미션 시작하기
      </Text>,
    );
    const el = screen.getByText("미션 시작하기");
    expect(el.tagName).toBe("P");
    expect(el).toHaveClass("text-title5_b_16", "text-fg-neutral-tertiary");
  });

  it("color를 생략하면 fg-neutral-primary를 쓴다", () => {
    render(
      <Text as="span" variant="body6_r_14">
        본문
      </Text>,
    );
    const el = screen.getByText("본문");
    expect(el.tagName).toBe("SPAN");
    expect(el).toHaveClass("text-fg-neutral-primary");
  });
});
