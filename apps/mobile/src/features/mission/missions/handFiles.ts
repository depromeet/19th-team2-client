import { Asset } from "expo-asset";
import { File } from "expo-file-system";

// 손 인식 파일을 외부에서 받지 않고 앱에 넣어 둔다. 앱스토어는 실행할 코드를 내려받는 앱을 허용하지 않고,
// 인터넷이 없어도 미션이 돼야 한다. 큰 파일은 @mediapipe/hands 패키지에서 바로 가져온다.
// .js는 Metro가 앱 코드로 읽어 버려서 확장자만 .txt로 바꿔 assets/hands에 둔다. 패키지 버전을 올리면 다시 복사한다.
// SIMD를 못 쓰는 기기용 파일은 뺐다. iOS 16.4와 최신 Android WebView는 모두 SIMD를 지원하고, 안 되면 다른 미션으로 바뀐다.
const FILES: { name: string; type: string; module: number }[] = [
  {
    name: "hands_solution_packed_assets_loader.js",
    type: "text/javascript",
    module: require("../../../../assets/hands/packed_assets_loader.txt"),
  },
  {
    name: "hands_solution_simd_wasm_bin.js",
    type: "text/javascript",
    module: require("../../../../assets/hands/simd_wasm_bin.txt"),
  },
  {
    name: "hands_solution_simd_wasm_bin.wasm",
    type: "application/wasm",
    module: require("@mediapipe/hands/hands_solution_simd_wasm_bin.wasm"),
  },
  {
    name: "hands_solution_packed_assets.data",
    type: "application/octet-stream",
    module: require("@mediapipe/hands/hands_solution_packed_assets.data"),
  },
  {
    name: "hands.binarypb",
    type: "application/octet-stream",
    module: require("@mediapipe/hands/hands.binarypb"),
  },
  {
    name: "hand_landmark_full.tflite",
    type: "application/octet-stream",
    module: require("@mediapipe/hands/hand_landmark_full.tflite"),
  },
  // 페이지가 이 파일을 받으면 시작하므로 마지막에 보낸다
  {
    name: "hands.js",
    type: "text/javascript",
    module: require("../../../../assets/hands/hands.txt"),
  },
];

// 한 번에 넘기는 글자 수. base64는 4글자씩 풀리므로 4의 배수로 자른다
const CHUNK = 512 * 1024;

/** 파일을 조각내어 WebView에 넣는다. 페이지는 vPage의 HandFiles.add로 받는다 */
export async function sendHandFiles(inject: (script: string) => void, cancelled: () => boolean) {
  for (const { name, type, module } of FILES) {
    const asset = await Asset.fromModule(module).downloadAsync();
    if (!asset.localUri) throw new Error(`손 인식 파일을 읽지 못했어요: ${name}`);
    const base64 = await new File(asset.localUri).base64();
    for (let i = 0; i < base64.length; i += CHUNK) {
      if (cancelled()) return;
      const last = i + CHUNK >= base64.length;
      inject(`HandFiles.add("${name}","${type}","${base64.slice(i, i + CHUNK)}",${last});true;`);
    }
  }
}
