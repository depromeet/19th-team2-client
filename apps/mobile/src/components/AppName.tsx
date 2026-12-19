import { type PaletteToken, type TypographyVariant, tokens } from "@team2/shared";
import { Text } from "@team2/ui";
import type { TrackedApp } from "@/features/screen-time/types";
import { AppLabel } from "@/modules/pauz-screen-time";

type AppNameProps = {
  app: Pick<TrackedApp, "name" | "selection">;
  variant: TypographyVariant;
  color: PaletteToken;
};

/** 앱 이름. iOS 스크린타임 앱은 이름을 읽을 수 없어 시스템 Label이 그린다 */
export function AppName({ app, variant, color }: AppNameProps) {
  if (app.selection && AppLabel) {
    const { fontSize, lineHeight } = tokens.typography[variant];
    return (
      <AppLabel
        selection={app.selection}
        mode="title"
        size={fontSize}
        color={tokens.palette[color]}
        style={{ height: lineHeight, alignSelf: "stretch" }}
      />
    );
  }
  return (
    <Text variant={variant} color={color} numberOfLines={1}>
      {app.name}
    </Text>
  );
}
