import { FadeInDown } from "react-native-reanimated";

/** 목록·카드가 위에서부터 차례로 올라오며 나타난다 */
export const enterStagger = (index: number) => FadeInDown.delay(80 + index * 60).duration(360);
