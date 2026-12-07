// Metro는 svg를 에셋으로 번들하고 에셋 id(number)를 준다 (apps/mobile/metro.config.js).
declare module "*.svg" {
  const asset: number;
  export default asset;
}
