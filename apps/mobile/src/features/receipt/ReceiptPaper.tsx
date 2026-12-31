import { formatCurrency, formatNumber, tokens } from "@team2/shared";
import { fontFamilyByWeight, Text } from "@team2/ui";
import type { ReactNode } from "react";
import { Image, type ImageStyle, Text as RNText, StyleSheet, View } from "react-native";
import Animated, { cubicBezier, useReducedMotion } from "react-native-reanimated";
import { AppName } from "@/components/AppName";
import { receiptFont } from "@/features/receipt/font";
import { comparisonText, receiptDuration, receiptStamp } from "@/features/receipt/receipt";
import type { TrackedApp } from "@/features/screen-time/types";
import type { UsageRecord } from "@/features/settings/dayCost";

const paper = require("../../../assets/images/receipt/paper.webp");
const clock = require("../../../assets/images/receipt/clock.webp");
const barcode = require("../../../assets/images/receipt/barcode.png");

export const RECEIPT_WIDTH = 296;
/** 종이 그림 원본 높이 (px). 폭이 영수증과 같아 늘이지 않고 위에서부터 보여 준다 */
const PAPER_HEIGHT = 4096;
const INK = "gray-800";
const DASHES = "-".repeat(35);

export type ReceiptData = {
  total: UsageRecord;
  used: { app: TrackedApp; usage: UsageRecord }[];
  /** 어제 같은 시각과의 금액 차이. 어제 기록이 없으면 null */
  diff: number | null;
  issuedAt: Date;
};

type ReceiptPaperProps = {
  receipt: ReceiptData;
  /** 저장할 이미지용. 네 모서리를 모두 둥글리고 움직임을 멈춘다 */
  still?: boolean;
};

/**
 * 오늘의 영수증 한 장. 화면과 저장할 이미지가 함께 쓴다.
 * 그림은 expo-image 대신 RN Image로 그린다. Android에서 expo-image의 하드웨어 비트맵은 화면을 이미지로 옮길 때 그려지지 않을 수 있다.
 */
export function ReceiptPaper({ receipt, still = false }: ReceiptPaperProps) {
  const { total, used, diff, issuedAt } = receipt;
  const stamp = receiptStamp(issuedAt);
  const comparison = comparisonText(diff);

  return (
    <View style={[styles.paper, still && styles.still]}>
      <Image source={paper} style={images.texture} />

      <View style={styles.summary}>
        <Text variant="body2_r_14" color={INK} align="center">
          오늘의 낭비
        </Text>
        <View style={styles.amountBlock}>
          <View style={styles.amount}>
            <RNText style={styles.sign}>-</RNText>
            <Text variant="head2_b_36" color={INK}>
              {formatNumber(total.cost)}
            </Text>
            <RNText style={styles.sign}>원</RNText>
          </View>
          {comparison ? (
            <Text variant="caption2_r_12" color={INK} align="center">
              {comparison}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.stamp}>
          <Mono small>{stamp.date}</Mono>
          <Mono small>{stamp.time}</Mono>
        </View>
        <Dashes />
        <Blink still={still}>
          <Mono medium align="center">
            Pauz the scroll
          </Mono>
        </Blink>
        <Dashes />
        <View style={styles.table}>
          <Row name={<Mono medium>app</Mono>} time="time" price="price" medium />
          <View style={styles.rows}>
            {used.map(({ app, usage }) => (
              <Row
                key={app.id}
                name={
                  app.selection ? (
                    <AppName app={app} variant="caption2_r_12" color={INK} />
                  ) : (
                    <Mono>{app.name}</Mono>
                  )
                }
                time={receiptDuration(usage.minutes)}
                price={formatCurrency(usage.cost)}
              />
            ))}
          </View>
        </View>
        <Dashes />
        <View style={styles.year}>
          <Mono>1년 뒤</Mono>
          <Mono>{formatCurrency(total.cost * 365)}</Mono>
        </View>
        <Dashes />
        <View style={styles.quote}>
          <Text variant="body2_r_14" color={INK} align="center">
            {"시간을 선택하는 것은\n시간을 절약하는 것이다.\n- 베이컨 -"}
          </Text>
          <Image source={clock} style={images.clock} />
        </View>
      </View>

      <View style={styles.code}>
        <Image source={barcode} style={images.barcode} resizeMode="stretch" />
        <Mono align="center">{stamp.code}</Mono>
      </View>
    </View>
  );
}

function Row({
  name,
  time,
  price,
  medium,
}: {
  name: ReactNode;
  time: string;
  price: string;
  medium?: boolean;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.name}>{name}</View>
      <View style={styles.values}>
        <Mono medium={medium}>{time}</Mono>
        <Mono medium={medium}>{price}</Mono>
      </View>
    </View>
  );
}

const Dashes = () => (
  <RNText
    style={[styles.mono, styles.medium, styles.dashes]}
    numberOfLines={1}
    ellipsizeMode="clip"
  >
    {DASHES}
  </RNText>
);

const blinking = {
  animationName: { "0%": { opacity: 1 }, "50%": { opacity: 0 }, "100%": { opacity: 1 } },
  animationDuration: "2s",
  animationIterationCount: "infinite",
  animationTimingFunction: cubicBezier(0.5, 0, 0.5, 1),
} as const;

/** 시안의 "Pauz the scroll"은 2초마다 천천히 깜빡인다 */
function Blink({ still, children }: { still: boolean; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  if (still || reduceMotion) return <View>{children}</View>;
  return <Animated.View style={blinking}>{children}</Animated.View>;
}

function Mono({
  children,
  medium = false,
  small = false,
  align,
}: {
  children: string;
  medium?: boolean;
  small?: boolean;
  align?: "center";
}) {
  return (
    <RNText
      numberOfLines={1}
      style={[styles.mono, medium && styles.medium, small && styles.small, { textAlign: align }]}
    >
      {children}
    </RNText>
  );
}

const ink = tokens.palette[INK];

const styles = StyleSheet.create({
  paper: {
    width: RECEIPT_WIDTH,
    gap: tokens.spacing[16],
    paddingTop: tokens.spacing[32],
    paddingHorizontal: tokens.spacing[20],
    paddingBottom: tokens.spacing[64],
    borderTopLeftRadius: tokens.radius[4],
    borderTopRightRadius: tokens.radius[4],
    overflow: "hidden",
    backgroundColor: tokens.palette["common-white"],
  },
  still: {
    borderBottomLeftRadius: tokens.radius[4],
    borderBottomRightRadius: tokens.radius[4],
  },
  summary: { gap: tokens.spacing[8] },
  amountBlock: { gap: tokens.spacing[2] },
  amount: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  // 부호와 "원"만 굵기가 다르다. 디자인 시스템에 32 medium이 없어 시안 값을 그대로 쓴다
  sign: {
    fontFamily: fontFamilyByWeight[500],
    fontSize: 32,
    lineHeight: 42,
    letterSpacing: -0.32,
    color: ink,
  },
  details: { gap: tokens.spacing[6] },
  stamp: { flexDirection: "row", justifyContent: "center", gap: tokens.spacing[20] },
  mono: { fontFamily: receiptFont.regular, fontSize: 12, lineHeight: 16, color: ink },
  medium: { fontFamily: receiptFont.medium },
  small: { fontSize: 10 },
  dashes: { lineHeight: 10, textAlign: "center" },
  table: { gap: tokens.spacing[12], paddingHorizontal: tokens.spacing[2] },
  rows: { gap: tokens.spacing[10] },
  row: { flexDirection: "row", alignItems: "center", gap: tokens.spacing[8] },
  name: { flex: 1 },
  values: { width: 147, flexDirection: "row", justifyContent: "space-between" },
  year: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: tokens.spacing[2],
  },
  quote: { gap: tokens.spacing[12] },
  code: { gap: tokens.spacing[2] },
});

// 이미지 스타일은 타입이 달라 따로 만든다
const images = StyleSheet.create<Record<"texture" | "clock" | "barcode", ImageStyle>>({
  texture: { position: "absolute", top: 0, left: 0, width: RECEIPT_WIDTH, height: PAPER_HEIGHT },
  clock: { width: 256, height: 147 },
  barcode: { width: 256, height: 40 },
});
