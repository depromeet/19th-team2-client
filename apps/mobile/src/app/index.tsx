import { Redirect } from "expo-router";

// TODO(0.1.1): 로그인·온보딩 완료 여부를 읽어 대시보드 또는 인트로로 보낸다.
export default function Index() {
  return <Redirect href="/splash" />;
}
