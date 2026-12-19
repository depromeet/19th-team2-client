import {
  AlphaType,
  BlendMode,
  ColorType,
  type SkCanvas,
  type SkImage,
  Skia,
  type SkPaint,
  type SkPicture,
  type SkRSXform,
} from "@shopify/react-native-skia";
import { useCallback, useEffect, useRef } from "react";
import { Platform, Vibration } from "react-native";
import { useSharedValue } from "react-native-reanimated";

/*
 * 미션 그림은 HTML canvas 코드를 옮긴 것이라 매 프레임 JS에서 다시 그린다.
 * 그린 결과(SkPicture)만 공유 값으로 넘기고, 화면에는 <Picture picture={...} />로 붙인다.
 */

const recorder = Skia.PictureRecorder();
const BOUNDS = Skia.XYWHRect(0, 0, 4096, 4096);

export function recordPicture(draw: (canvas: SkCanvas) => void): SkPicture {
  const canvas = recorder.beginRecording(BOUNDS);
  draw(canvas);
  return recorder.finishRecordingAsPicture();
}

const EMPTY = recordPicture(() => {});

/** 한 프레임을 그린다. 다음 프레임도 필요하면 true를 돌려준다 (멈춰 있는 화면은 false로 쉰다) */
export type FrameRenderer = (canvas: SkCanvas, now: number, dt: number) => boolean;

/** requestAnimationFrame으로 render를 돌린다. 쉬고 있을 때 다시 깨우려면 kick()을 부른다 */
export function useFrameLoop(render: FrameRenderer | null) {
  const picture = useSharedValue<SkPicture>(EMPTY);
  const renderRef = useRef(render);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    renderRef.current = render;
  });

  const kick = useCallback(() => {
    if (raf.current) return;
    // 탭 시각과 같은 시계를 쓴다 (rAF 인자는 플랫폼마다 기준이 다를 수 있다)
    const tick = () => {
      const ms = performance.now();
      raf.current = 0;
      const draw = renderRef.current;
      if (!draw) {
        last.current = 0;
        return;
      }
      const dt = last.current ? Math.min(0.05, (ms - last.current) / 1000) : 1 / 60;
      last.current = ms;
      let more = false;
      picture.value = recordPicture((canvas) => {
        more = draw(canvas, ms / 1000, dt);
      });
      if (more) raf.current = requestAnimationFrame(tick);
      else last.current = 0;
    };
    raf.current = requestAnimationFrame(tick);
  }, [picture]);

  useEffect(() => {
    if (render) kick();
  }, [render, kick]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    },
    [],
  );

  return { picture, kick };
}

/** 4x4 흰 사각형. 입자를 drawAtlas로 한꺼번에 그릴 때 쓴다 */
const SPRITE_SIZE = 4;
let sprite: SkImage | null = null;
function whiteSprite(): SkImage | null {
  if (sprite) return sprite;
  const bytes = new Uint8Array(SPRITE_SIZE * SPRITE_SIZE * 4).fill(255);
  sprite = Skia.Image.MakeImage(
    {
      width: SPRITE_SIZE,
      height: SPRITE_SIZE,
      alphaType: AlphaType.Premul,
      colorType: ColorType.RGBA_8888,
    },
    Skia.Data.fromBytes(bytes),
    SPRITE_SIZE * 4,
  );
  return sprite;
}

type Xform = { scos: number; ssin: number; tx: number; ty: number };
type Rgba = [number, number, number, number];
const SRC = { x: 0, y: 0, width: SPRITE_SIZE, height: SPRITE_SIZE };

/**
 * 크기·투명도가 제각각인 작은 사각형 수천 개를 drawAtlas 한 번으로 그린다.
 * canvas의 fillRect를 입자마다 부르면 JSI 호출이 너무 많아 프레임이 밀린다.
 */
export class ParticleBatch {
  private xforms: Xform[] = [];
  private colors: Rgba[] = [];
  private srcs: (typeof SRC)[] = [];
  private n = 0;

  /** (x, y)를 중심으로 한 변이 size인 사각형 */
  add(x: number, y: number, size: number, alpha: number, r = 1, g = 1, b = 1) {
    if (alpha <= 0.002 || size <= 0) return;
    const i = this.n++;
    const s = size / SPRITE_SIZE;
    const half = size / 2;
    const xf = this.xforms[i];
    if (xf) {
      xf.scos = s;
      xf.tx = x - half;
      xf.ty = y - half;
      const c = this.colors[i] as Rgba;
      c[0] = r;
      c[1] = g;
      c[2] = b;
      c[3] = Math.min(1, alpha);
    } else {
      this.xforms.push({ scos: s, ssin: 0, tx: x - half, ty: y - half });
      this.colors.push([r, g, b, Math.min(1, alpha)]);
      this.srcs.push(SRC);
    }
  }

  flush(canvas: SkCanvas, paint: SkPaint) {
    const image = whiteSprite();
    if (this.n && image) {
      const n = this.n;
      canvas.drawAtlas(
        image,
        this.srcs.slice(0, n),
        this.xforms.slice(0, n) as unknown as SkRSXform[],
        paint,
        BlendMode.Modulate,
        this.colors.slice(0, n) as unknown as Float32Array[],
      );
    }
    this.n = 0;
  }
}

/** "rgba(...)"·"#..."를 SkColor로. 프레임마다 문자열을 해석하지 않도록 모듈에서 미리 만든다 */
export const color = (value: string) => Skia.Color(value);

export function fillPaint(value?: string) {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  if (value) paint.setColor(color(value));
  return paint;
}

/** 시안 진동. iOS의 Vibration은 길이를 못 정하고 0.4초씩 울려서 Android에서만 쓴다 */
export function vibrate(pattern: number | number[]) {
  if (Platform.OS === "android") Vibration.vibrate(pattern);
}
