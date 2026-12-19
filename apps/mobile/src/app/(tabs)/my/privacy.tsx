import { Text } from "@team2/ui";
import { useState } from "react";
import { CheckCircle } from "@/components/CheckCircle";
import { DocumentScreen } from "@/features/my/DocumentScreen";
import { Dropdown, DropdownItem } from "@/features/my/Dropdown";
import { privacy } from "@/features/my/legal";

const languages = [
  { id: "ko", label: "한국어" },
  { id: "en", label: "ENGLISH" },
] as const;

/** 11 개인정보처리방침. 영문 본문이 아직 없어 ENGLISH를 골라도 한국어 본문을 보여 준다 */
export default function PrivacyScreen() {
  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState<(typeof languages)[number]["id"]>("ko");
  const current = languages.find((l) => l.id === language) ?? languages[0];

  return (
    <DocumentScreen
      navTitle="개인정보처리방침"
      title={privacy.title}
      selector={
        <Dropdown title={current.label} open={open} onToggle={() => setOpen(!open)}>
          {languages.map((l) => (
            <DropdownItem
              key={l.id}
              selected={l.id === language}
              accessibilityLabel={l.label}
              onPress={() => {
                setLanguage(l.id);
                setOpen(false);
              }}
            >
              <Text variant="body1_m_16" color="common-white">
                {l.label}
              </Text>
              <CheckCircle checked={l.id === language} />
            </DropdownItem>
          ))}
        </Dropdown>
      }
      body={privacy.body}
    />
  );
}
