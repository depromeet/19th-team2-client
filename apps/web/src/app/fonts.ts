import localFont from "next/font/local";

// Figma font-family/default. 한글 상용 2,350자 서브셋이라 용량이 작다 (OFL, fonts/LICENSE_OFL.txt).
export const spoqaHanSansNeo = localFont({
  src: [
    { path: "./fonts/SpoqaHanSansNeo-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/SpoqaHanSansNeo-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/SpoqaHanSansNeo-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-spoqa",
  display: "swap",
});
