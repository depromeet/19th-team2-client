import { fireEvent, render, screen } from "@testing-library/react";
import { SelectCard } from "./SelectCard";

describe("SelectCard (web)", () => {
  it("선택 여부를 aria-pressed로 알리고 누르면 onPress를 호출한다", () => {
    const onPress = vi.fn();
    const { rerender } = render(
      <SelectCard title="사용 시간 접근" description="필수" selected={false} onPress={onPress} />,
    );
    const card = screen.getByRole("button", { name: /사용 시간 접근/ });
    expect(card).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(card);
    expect(onPress).toHaveBeenCalledOnce();

    rerender(<SelectCard title="사용 시간 접근" selected onPress={onPress} />);
    expect(card).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("필수")).not.toBeInTheDocument();
  });
});
