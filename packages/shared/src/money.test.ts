import {
  costOf,
  daysPerYear,
  formatCurrency,
  formatDuration,
  formatNumber,
  formatWon,
  MINIMUM_WAGE,
} from "./money";

describe("money", () => {
  it("금액을 원 단위로 콤마를 붙여 쓴다", () => {
    expect(formatWon(12000)).toBe("12,000원");
    expect(formatWon(4708500, { signed: true })).toBe("-4,708,500원");
    expect(formatWon(0, { signed: true })).toBe("0원");
    expect(formatNumber(MINIMUM_WAGE)).toBe("10,320");
  });

  it("분을 시간·분으로 쓴다", () => {
    expect(formatDuration(75)).toBe("1시간 15분");
    expect(formatDuration(48)).toBe("48분");
    expect(formatDuration(456 * 60)).toBe("456시간");
    expect(formatDuration(0)).toBe("0분");
  });

  it("쓴 시간을 시급으로 바꾼다", () => {
    expect(costOf(75, 12000)).toBe(15000);
    expect(costOf(30, MINIMUM_WAGE)).toBe(5160);
  });

  it("하루 사용 시간을 1년 중 화면 속에서 보낸 날로 바꾼다", () => {
    expect(daysPerYear(75)).toBe(19);
  });
});

describe("formatCurrency", () => {
  it("₩ 기호를 앞에 붙이고 콤마로 묶는다", () => {
    expect(formatCurrency(100000)).toBe("₩100,000");
    expect(formatCurrency(0)).toBe("₩0");
  });
});
