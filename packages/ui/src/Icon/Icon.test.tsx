import { render } from "@testing-library/react";
import { Icon } from "./Icon";

describe("Icon (web)", () => {
  it("Figma 원본 크기로 장식용 이미지를 그린다", () => {
    const { container } = render(<Icon name="clock" />);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("width", "28");
    expect(img).toHaveAttribute("aria-hidden", "true");
    expect(img?.getAttribute("src")).toMatch(/clock/i);
  });

  it("size로 크기를 바꾼다", () => {
    const { container } = render(<Icon name="bell" size={20} />);
    expect(container.querySelector("img")).toHaveAttribute("height", "20");
  });
});
