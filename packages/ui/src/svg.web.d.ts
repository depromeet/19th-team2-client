// Next는 정적 이미지 객체({ src })를, Vite(테스트)는 URL 문자열을 준다.
declare module "*.svg" {
  const asset: string | { src: string };
  export default asset;
}
