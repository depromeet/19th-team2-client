import {
  BlendMode,
  BlurStyle,
  PaintStyle,
  type SkCanvas,
  type SkImage,
  Skia,
  type SkPaint,
  StrokeCap,
  StrokeJoin,
  TileMode,
} from "@shopify/react-native-skia";
import { CAT_BODY_MASKS } from "@/features/mission/missions/handoffData";
import { color } from "@/features/mission/missions/skia";

/*
 * 고양이 쓰다듬기 (핸드오프 cat.html)의 canvas 그리기와 상태 흐름을 Skia로 옮긴 것. 수치는 원본 그대로다.
 * 그림 좌표(PW x PH = 1200 x 1810)에서 그리고, 화면에 맞춰 s배로 줄인다.
 */

export const CAT_COATS = ["black", "cheese", "gray", "calico", "mack"] as const;
export type CatCoat = (typeof CAT_COATS)[number];

const META = {
  parts: {
    body: { src: [0, 0, 860, 1320], dst: [280, 470] },
    earL: { src: [860, 0, 119, 118], dst: [388, 499] },
    earR: { src: [860, 122, 112, 113], dst: [549, 500] },
    tail1: { src: [860, 239, 226, 198], dst: [757, 1479] },
    tail2: { src: [860, 441, 193, 185], dst: [926, 1572] },
  },
  pivots: {
    earL: [439, 584],
    earR: [616, 584],
    tail1: [790, 1580],
    tail2: [957, 1624.6],
    body: [590, 1645],
  },
} as const;
type Part = keyof typeof META.parts;
const PW = 1200;
const PH = 1810;
const HAND = { cx: 217, cy: 583, sc: 0.78 };
/** 등을 이만큼(그림 좌표) 쓸 때마다 1점 */
const STROKE = 300;
const DEG = 180 / Math.PI;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const ap = (c: number, t: number, dt: number, r: number) => c + (t - c) * (1 - Math.exp(-r * dt));
const ease = (t: number) => t * t * (3 - 2 * t);

/** 몸통 그림의 불투명 영역 (215x330, 4px 단위) */
function decodeMask(b64: string): Uint8Array {
  const table = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const clean = b64.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let bits = 0;
  let value = 0;
  let o = 0;
  for (const ch of clean) {
    value = (value << 6) | table.indexOf(ch);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (value >> bits) & 255;
    }
  }
  return out;
}

export type CatPhase = "ready" | "calm" | "warn" | "angry" | "attack" | "dead";

export type CatEvents = {
  /** 1점 올랐다. 4점마다 "골골골" */
  onScore: (score: number, x: number, y: number) => void;
  onPhase: (phase: CatPhase) => void;
  /** 냥펀치 (쉭 소리, 진동) */
  onAttack: () => void;
  /** 골골송·으르렁 음량 (0~1) */
  onVolume: (purr: number, growl: number) => void;
};

type TrailPoint = { x: number; y: number; t: number; s: number };
type Images = { bg: SkImage; cat: SkImage; hand: SkImage | null; handShadow: SkImage | null };

const C = {
  contact0: color("rgba(20,16,14,0.5)"),
  contact1: color("rgba(20,16,14,0.28)"),
  contact2: color("rgba(20,16,14,0)"),
  shadow: color("rgba(20,16,14,0.4)"),
  vig0: color("rgba(229,72,77,0)"),
  vig1: color("rgba(229,72,77,0.32)"),
  flash0: color("rgba(121,99,255,0)"),
  flash1: color("rgba(70,50,190,0.42)"),
  flashWhite: color("#f0e9ff"),
  slashGlow: color("rgba(158,143,248,0.95)"),
  slashFill: color("rgba(184,156,255,0.55)"),
  slashCoreGlow: color("rgba(240,233,255,0.9)"),
  slashA: color("rgba(255,255,255,0.2)"),
  slashB: color("#ffffff"),
  slashC: color("rgba(240,233,255,0.85)"),
};

export class CatGame {
  phase: CatPhase = "ready";
  score = 0;
  private W = 1;
  private H = 1;
  private s = 0.4;
  private tx = 0;
  private ty = 0;
  private sb = 0.4;
  private bx = 0;
  private by = 0;
  private T = 0;
  private pT = 0;
  private fake = false;
  private grace = 0;
  private lookMove = 0;
  private atkT = 0;
  private acc = 0;
  private px = 0;
  private py = 0;
  private lx = 0;
  private ly = 0;
  private down = false;
  private demo = true;
  private upAt = -9;
  private away = false;
  private lastU = 0;
  private hx = 600;
  private hy = 2600;
  private press = 0;
  private pet = 0;
  private ear = 0;
  private over = 0;
  private petAt = -9;
  private twS = -9;
  private twSide = 1;
  private twNext = 3;
  private vig = 0;
  private trail: TrailPoint[] = [];
  private seg = 0;
  private A = { k: 1, jx: 0, jy: 0, t1: 0, t2: 0, eL: 0, eR: 0, eS: 1, eY: 0 };
  private mask: Uint8Array;
  private paint: SkPaint;
  private imagePaint: SkPaint;
  private shadowPaint: SkPaint;

  constructor(
    private img: Images,
    coat: CatCoat,
    private events: CatEvents,
  ) {
    this.mask = decodeMask(CAT_BODY_MASKS[coat] ?? "");
    this.paint = Skia.Paint();
    this.paint.setAntiAlias(true);
    this.imagePaint = Skia.Paint();
    this.imagePaint.setAntiAlias(true);
    this.shadowPaint = Skia.Paint();
    this.shadowPaint.setAntiAlias(true);
  }

  layout(W: number, H: number) {
    this.W = W;
    this.H = H;
    // 배경은 늘 화면을 덮고, 고양이는 조금 작게 같은 바닥 자리에 세운다
    const cover = Math.max(W / PW, H / PH);
    this.s = Math.min(cover * 0.88, (H - 250) / 1310, (W * 0.92) / 830);
    this.sb = cover;
    this.bx = Math.min(0, Math.max(W - PW * cover, W / 2 - 650 * cover));
    this.by = Math.min(0, Math.max(H - PH * cover, H - 110 - 1645 * cover));
    const ax = this.bx + 590 * cover;
    const ay = this.by + 1645 * cover;
    this.tx = ax - 590 * this.s;
    this.ty = Math.max(ay - 1645 * this.s, 150 - 470 * this.s);
    if (this.phase === "ready") {
      this.px = W * 0.5;
      this.py = H + 300;
    }
  }

  private toP(x: number, y: number) {
    return { x: (x - this.tx) / this.s, y: (y - this.ty) / this.s };
  }

  /** 그림 좌표 → 화면 좌표. 말풍선 자리에 쓴다 */
  toScreen(x: number, y: number) {
    return { x: this.tx + x * this.s, y: this.ty + y * this.s };
  }

  private inside(p: { x: number; y: number }) {
    if (this.mask.length) {
      const ix = Math.floor((p.x - 280) / 4);
      const iy = Math.floor((p.y - 470) / 4);
      if (ix < 0 || iy < 0 || ix >= 215 || iy >= 330) return false;
      const i = iy * 215 + ix;
      return (((this.mask[i >> 3] as number) >> (i & 7)) & 1) === 1;
    }
    return ((p.x - 575) / 260) ** 2 + ((p.y - 1150) / 520) ** 2 < 1;
  }

  private calmDur() {
    return rand(2.4, 5.4) * Math.max(0.5, 1 - this.score * 0.012);
  }

  private setPhase(phase: CatPhase) {
    this.phase = phase;
    this.events.onPhase(phase);
  }

  private addTrail(p: { x: number; y: number }) {
    const l = this.trail[this.trail.length - 1];
    if (l && l.s === this.seg && Math.hypot(p.x - l.x, p.y - l.y) < 10) return;
    this.trail.push({ x: p.x, y: p.y, t: this.T, s: this.seg });
  }

  private stroke(x0: number, y0: number, x1: number, y1: number) {
    const { phase } = this;
    if (phase !== "calm" && phase !== "warn" && phase !== "angry") return;
    const a = this.toP(x0, y0);
    const b = this.toP(x1, y1);
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d < 0.5 || !this.inside(b)) return;
    if (phase === "angry") {
      if (this.grace <= 0) {
        this.lookMove += d;
        if (this.lookMove > 22) this.attack();
      }
      return;
    }
    this.petAt = this.T;
    this.addTrail(b);
    this.acc += d;
    while (this.acc >= STROKE) {
      this.acc -= STROKE;
      this.score++;
      this.events.onScore(this.score, this.px, this.py - 70);
    }
  }

  private attack() {
    this.setPhase("attack");
    this.pT = 1.05;
    this.atkT = this.T;
    this.down = false;
    this.events.onAttack();
  }

  // ---- 입력 ----
  pointerDown(x: number, y: number) {
    if (this.phase === "ready") {
      this.demo = false;
      this.away = true;
      this.setPhase("calm");
      this.pT = this.calmDur() + 1.2;
    }
    if (this.phase === "dead" || this.phase === "attack") return;
    this.demo = false;
    this.away = false;
    this.down = true;
    this.px = x;
    this.lx = x;
    this.py = y;
    this.ly = y;
    this.seg++;
  }

  pointerMove(x: number, y: number) {
    if (this.phase === "dead") return;
    this.px = x;
    this.py = y;
    if (this.down) this.stroke(this.lx, this.ly, x, y);
    this.lx = x;
    this.ly = y;
  }

  pointerUp() {
    if (this.down) {
      this.down = false;
      this.upAt = this.T;
    }
  }

  // ---- 한 프레임 ----
  frame(g: SkCanvas, now: number, dt: number): boolean {
    this.T = now;
    const { T, A } = this;
    if (this.phase === "calm") {
      this.pT -= dt;
      if (this.pT <= 0) {
        this.setPhase("warn");
        this.pT = rand(0.6, 0.8);
        this.fake = this.score > 4 && Math.random() < 0.25;
      }
    } else if (this.phase === "warn") {
      this.pT -= dt;
      if (this.pT <= 0) {
        if (this.fake) {
          this.setPhase("calm");
          this.pT = this.calmDur();
        } else {
          this.setPhase("angry");
          this.pT = rand(1.4, 2.5);
          this.grace = 0.2;
          this.lookMove = 0;
        }
      }
    } else if (this.phase === "angry") {
      this.pT -= dt;
      this.grace -= dt;
      if (this.pT <= 0) {
        this.setPhase("calm");
        this.pT = this.calmDur();
      }
    } else if (this.phase === "attack") {
      this.pT -= dt;
      if (this.pT <= 0) this.setPhase("dead");
    }

    let tgx: number;
    let tgy: number;
    let tp: number;
    if (this.demo) {
      // 처음에는 손이 저절로 등을 쓸어 보인다
      const u = (T * 0.38) % 1;
      if (u < this.lastU) this.seg++;
      this.lastU = u;
      if (u < 0.62) {
        const e = ease(u / 0.62);
        tgx = 560 + 30 * e + Math.sin(e * 3.1) * 25;
        tgy = 840 + 520 * e;
        tp = 1;
        if (e > 0.03 && e < 0.97) {
          this.petAt = T;
          this.addTrail({ x: tgx, y: tgy });
        }
      } else {
        const e = ease((u - 0.62) / 0.38);
        tgx = 590 - 30 * e + Math.sin(e * 3.1) * 70;
        tgy = 1360 - 520 * e - Math.sin(e * 3.1) * 120;
        tp = 0;
      }
    } else {
      const p = this.toP(this.px, this.py);
      tgx = p.x;
      tgy = p.y;
      tp = this.down ? 1 : 0;
      if (this.away || (!this.down && T - this.upAt > 0.8)) tgy = this.toP(0, this.H).y + 800;
    }
    this.hx = ap(this.hx, tgx, dt, 30);
    this.hy = ap(this.hy, tgy, dt, 30);
    this.press = ap(this.press, tp, dt, 14);
    this.over = ap(this.over, this.inside({ x: this.hx, y: this.hy }) ? 1 : 0, dt, 10);

    const { phase } = this;
    const petting = T - this.petAt < 0.18 && phase !== "angry" && phase !== "attack";
    this.pet = ap(this.pet, petting ? 1 : 0, dt, petting ? 7 : 2.5);
    const angry = phase === "angry" || phase === "attack";
    this.ear = ap(
      this.ear,
      phase === "warn" ? 0.55 : angry ? 1 : 0,
      dt,
      phase === "warn" ? 18 : 10,
    );
    if (phase === "calm" || phase === "ready") {
      this.twNext -= dt;
      if (this.twNext <= 0) {
        this.twNext = rand(2.5, 6);
        this.twS = T;
        this.twSide = Math.random() < 0.5 ? -1 : 1;
      }
    }
    const tw =
      T - this.twS < 0.5 ? Math.sin((T - this.twS) * 36) * Math.exp(-(T - this.twS) * 8) * 0.16 : 0;
    const { pet, ear } = this;
    A.k = 1 + 0.004 * Math.sin(T * 2.2) + 0.012 * pet;
    const sh = phase === "attack" ? Math.max(0, 1 - (T - this.atkT) / 0.45) : 0;
    A.jx = Math.sin(T * 91) * 1.3 * pet + Math.sin(T * 55) * 16 * sh;
    A.jy = Math.cos(T * 77) * 0.9 * pet;
    A.eL = -0.95 * ear + (this.twSide < 0 ? tw : 0);
    A.eR = 0.95 * ear + (this.twSide > 0 ? -tw : 0);
    A.eS = 1 - 0.3 * ear;
    A.eY = 9 * ear;
    A.t1 =
      0.05 * Math.sin(T * 1.5) +
      pet * 0.03 * Math.sin(T * 3) +
      (angry ? 0.07 * Math.sin(T * 12) : 0);
    A.t2 =
      0.13 * Math.sin(T * 1.5 + 0.9) +
      pet * 0.08 * Math.sin(T * 3 + 0.5) +
      (phase === "warn" ? 0.12 * Math.sin(T * 16) : 0) +
      (angry ? 0.22 * Math.sin(T * 12 + 0.7) : 0);
    // 원본 #vig는 opacity .25초 전환
    this.vig = ap(this.vig, phase === "angry" ? 1 : 0, dt, 12);

    this.draw(g);
    // 원본처럼 첫 터치 전(손이 저절로 쓰다듬는 시연)에는 소리를 내지 않는다
    this.events.onVolume(
      phase === "ready" ? 0 : 0.5 * pet * (0.75 + 0.25 * Math.sin(T * 2.4)),
      phase === "angry" ? 0.35 : 0,
    );
    return true;
  }

  private shake() {
    // 원본 @keyframes shake: .05초 뒤 .45초 동안
    const t = (this.T - this.atkT - 0.05) / 0.45;
    if (this.phase !== "attack" || t < 0 || t > 1) return { x: 0, y: 0 };
    const keys: [number, number, number][] = [
      [0, 0, 0],
      [0.2, -12, 6],
      [0.4, 10, -8],
      [0.6, -7, 4],
      [0.8, 4, -2],
      [1, 0, 0],
    ];
    for (let i = 1; i < keys.length; i++) {
      const b = keys[i] as [number, number, number];
      const a = keys[i - 1] as [number, number, number];
      if (t <= b[0]) {
        const f = ease((t - a[0]) / (b[0] - a[0]));
        return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f };
      }
    }
    return { x: 0, y: 0 };
  }

  private part(g: SkCanvas, at: SkImage, n: Part, paint: SkPaint) {
    const p = META.parts[n];
    g.drawImageRect(
      at,
      { x: p.src[0], y: p.src[1], width: p.src[2], height: p.src[3] },
      { x: p.dst[0], y: p.dst[1], width: p.src[2], height: p.src[3] },
      paint,
    );
  }

  private bodyTf(g: SkCanvas) {
    const [bx, by] = META.pivots.body;
    g.translate(bx + this.A.jx, by + this.A.jy);
    g.scale(1, this.A.k);
    g.translate(-bx, -by);
  }

  private draw(g: SkCanvas) {
    const { img, W, H } = this;
    const f = this.paint;
    f.setShader(null);
    f.setColor(color("#121213"));
    g.drawRect({ x: 0, y: 0, width: W, height: H }, f);

    const shake = this.shake();
    g.save();
    g.translate(shake.x, shake.y);
    g.save();
    g.translate(this.bx, this.by);
    g.scale(this.sb, this.sb);
    this.imagePaint.setAlphaf(1);
    g.drawImageRect(
      img.bg,
      { x: 0, y: 0, width: img.bg.width(), height: img.bg.height() },
      { x: 0, y: 0, width: PW, height: PH },
      this.imagePaint,
    );
    g.restore();

    g.save();
    g.translate(this.tx, this.ty);
    g.scale(this.s, this.s);
    this.drawCat(g, img.cat);
    this.drawSheen(g, img.cat);
    const anc = this.toP(W * 0.3, H);
    const ax = anc.x;
    const ay = anc.y + 1500;
    let ang = Math.atan2(-(ax - this.hx), ay - this.hy);
    ang = Math.max(-0.62, Math.min(0.62, ang));
    this.drawHand(
      g,
      ang,
      HAND.sc * (1.02 - 0.05 * this.press),
      (0.18 + 0.2 * this.press) * (0.35 + 0.65 * this.over),
    );
    g.restore();
    g.restore();

    if (this.vig > 0.01) {
      f.setShader(
        Skia.Shader.MakeRadialGradient(
          { x: W / 2, y: H / 2 },
          Math.hypot(W, H) / 2,
          [C.vig0, C.vig1],
          [0.48, 1],
          TileMode.Clamp,
        ),
      );
      f.setAlphaf(this.vig);
      g.drawRect({ x: 0, y: 0, width: W, height: H }, f);
      f.setShader(null);
      f.setAlphaf(1);
    }
    this.drawAttack(g);
  }

  private drawCat(g: SkCanvas, at: SkImage) {
    const { A } = this;
    const [t1x, t1y] = META.pivots.tail1;
    const [t2x, t2y] = META.pivots.tail2;
    // 바닥에 닿는 부드러운 그림자
    g.save();
    g.translate(600, 1650);
    g.scale(1, 0.2);
    const f = this.paint;
    f.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: 0, y: 0 },
        340,
        [C.contact0, C.contact1, C.contact2],
        [0, 0.55, 1],
        TileMode.Clamp,
      ),
    );
    g.drawCircle(0, 0, 340, f);
    f.setShader(null);
    g.restore();

    // 꼬리에만 그림자 (원본 shadowBlur 16, offset 5,12 — 그림 좌표 기준)
    const tail = this.shadowPaint;
    tail.setImageFilter(Skia.ImageFilter.MakeDropShadow(5, 12, 8, 8, C.shadow));
    g.save();
    g.translate(t1x, t1y);
    g.rotate(A.t1 * DEG, 0, 0);
    g.translate(-t1x, -t1y);
    this.part(g, at, "tail1", tail);
    g.translate(t2x, t2y);
    g.rotate(A.t2 * DEG, 0, 0);
    g.translate(-t2x, -t2y);
    this.part(g, at, "tail2", tail);
    g.restore();

    g.save();
    this.bodyTf(g);
    this.part(g, at, "body", this.imagePaint);
    for (const [n, a] of [
      ["earL", A.eL],
      ["earR", A.eR],
    ] as const) {
      const [ex, ey] = META.pivots[n];
      g.save();
      g.translate(ex, ey + A.eY);
      g.rotate(a * DEG, 0, 0);
      g.scale(1, A.eS);
      g.translate(-ex, -ey);
      this.part(g, at, n, this.imagePaint);
      g.restore();
    }
    g.restore();
  }

  /** 쓰다듬은 자리가 잠깐 반짝인다: 흰 획을 몸통 모양으로 잘라 soft-light로 얹는다 */
  private drawSheen(g: SkCanvas, at: SkImage) {
    while (this.trail.length && this.T - (this.trail[0] as TrailPoint).t > 0.7) this.trail.shift();
    if (this.trail.length < 2) return;
    g.save();
    this.bodyTf(g);
    const layer = Skia.Paint();
    layer.setBlendMode(BlendMode.SoftLight);
    layer.setAlphaf(0.4);
    g.saveLayer(layer);
    const s = Skia.Paint();
    s.setAntiAlias(true);
    s.setStyle(PaintStyle.Stroke);
    s.setStrokeCap(StrokeCap.Round);
    s.setStrokeJoin(StrokeJoin.Round);
    for (const [w, m] of [
      [80, 0.3],
      [34, 0.5],
    ] as const) {
      s.setStrokeWidth(w);
      for (let i = 1; i < this.trail.length; i++) {
        const a = this.trail[i - 1] as TrailPoint;
        const b = this.trail[i] as TrailPoint;
        if (a.s !== b.s) continue;
        const fade = 1 - (this.T - b.t) / 0.7;
        s.setColor(color("#ffffff"));
        s.setAlphaf(Math.max(0, fade * m));
        g.drawLine(a.x, a.y, b.x, b.y, s);
      }
    }
    const mask = Skia.Paint();
    mask.setBlendMode(BlendMode.DstIn);
    this.part(g, at, "body", mask);
    g.restore();
    g.restore();
  }

  private drawHand(g: SkCanvas, ang: number, sc: number, shA: number) {
    const H_ = this.img.hand;
    const S_ = this.img.handShadow;
    if (!H_) return;
    const p = this.imagePaint;
    if (S_ && shA > 0.01) {
      const ox = 10 + 26 * (1 - this.press);
      const oy = 16 + 40 * (1 - this.press);
      g.save();
      g.translate(this.hx + ox, this.hy + oy);
      g.rotate(ang * DEG, 0, 0);
      g.scale(sc, sc);
      g.translate(-HAND.cx, -HAND.cy);
      p.setAlphaf(shA);
      g.drawImageRect(
        S_,
        { x: 0, y: 0, width: S_.width(), height: S_.height() },
        { x: -60, y: -60, width: 562, height: 1460 },
        p,
      );
      // 팔은 화면 밖까지 이어지도록 마지막 줄을 길게 늘인다
      g.drawImageRect(
        S_,
        { x: 0, y: S_.height() - 3, width: S_.width(), height: 3 },
        { x: -60, y: 1398, width: 562, height: 2600 },
        p,
      );
      g.restore();
    }
    p.setAlphaf(1);
    g.save();
    g.translate(this.hx, this.hy);
    g.rotate(ang * DEG, 0, 0);
    g.scale(sc, sc);
    g.translate(-HAND.cx, -HAND.cy);
    g.drawImageRect(
      H_,
      { x: 0, y: 0, width: H_.width(), height: H_.height() },
      { x: 0, y: 0, width: H_.width(), height: H_.height() },
      p,
    );
    g.drawImageRect(
      H_,
      { x: 0, y: H_.height() - 6, width: H_.width(), height: 6 },
      { x: 0, y: H_.height() - 1, width: H_.width(), height: 2600 },
      p,
    );
    g.restore();
  }

  /** 냥펀치: 보랏빛 번쩍임 + 할퀸 자국 세 줄 (원본 #atk, #slash) */
  private drawAttack(g: SkCanvas) {
    const { W, H } = this;
    const t = this.T - this.atkT;
    const live = (this.phase === "attack" || this.phase === "dead") && t >= 0 && t < 1.8;
    const f = this.paint;
    if (this.phase === "attack") {
      // ::after 흰 번쩍임 .32초, ::before 가장자리 보라 .9초 (.05초 뒤)
      const white = t < 0.32 ? 0.55 * (1 - t / 0.32) : 0;
      const ft = (t - 0.05) / 0.9;
      const edge = ft < 0 ? 0 : ft < 0.25 ? ft / 0.25 : 1 - 0.3 * Math.min(1, (ft - 0.25) / 0.75);
      if (edge > 0) {
        g.save();
        g.translate(W / 2, H * 0.46);
        g.scale(1.2 * W, 0.9 * H);
        f.setShader(
          Skia.Shader.MakeRadialGradient(
            { x: 0, y: 0 },
            1,
            [C.flash0, C.flash1],
            [0.35, 1],
            TileMode.Clamp,
          ),
        );
        f.setAlphaf(edge);
        g.drawRect({ x: -2, y: -2, width: 4, height: 4 }, f);
        f.setShader(null);
        g.restore();
      }
      if (white > 0) {
        f.setColor(C.flashWhite);
        f.setAlphaf(white);
        g.drawRect({ x: 0, y: 0, width: W, height: H }, f);
      }
      f.setAlphaf(1);
    }
    if (!live) return;
    const cx = W * 0.52;
    const cy = H * 0.44;
    const len = Math.min(W * 0.95, H * 0.62);
    const angle = 2.08;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const nx = -uy;
    const ny = ux;
    const fade = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 1.1);
    for (let i = 0; i < 3; i++) {
      const p = Math.min(1, Math.max(0, (t - 0.04 - i * 0.055) / 0.12));
      if (p <= 0) continue;
      const off = (i - 1) * len * 0.17;
      const L = len * (i === 1 ? 1 : 0.86);
      const x0 = cx - ux * L * 0.5 + nx * off;
      const y0 = cy - uy * L * 0.5 + ny * off;
      const mw = i === 1 ? 11 : 9;
      const pts: [number, number, number][] = [];
      const N = 26;
      for (let k = 0; k <= N; k++) {
        const q = (p * k) / N;
        const c = Math.sin(Math.PI * q) * L * 0.035;
        const w = mw * Math.sin(Math.PI * Math.min(1, (q / p) * 0.5 + q * 0.5)) ** 0.8;
        pts.push([x0 + ux * L * q + nx * c, y0 + uy * L * q + ny * c, w]);
      }
      const path = (scale: number) => {
        const b = Skia.PathBuilder.Make();
        pts.forEach(([x, y, w], k) => {
          const X = x + nx * w * scale * 0.5;
          const Y = y + ny * w * scale * 0.5;
          if (k) b.lineTo(X, Y);
          else b.moveTo(X, Y);
        });
        for (let k = pts.length - 1; k >= 0; k--) {
          const [x, y, w] = pts[k] as [number, number, number];
          b.lineTo(x - nx * w * scale * 0.5, y - ny * w * scale * 0.5);
        }
        b.close();
        return b.build();
      };
      const outer = path(1);
      // 원본 shadowBlur 26의 보랏빛 번짐
      const glow = Skia.Paint();
      glow.setAntiAlias(true);
      glow.setColor(C.slashGlow);
      glow.setAlphaf(fade * 0.95);
      glow.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 13, true));
      g.drawPath(outer, glow);
      const fill = Skia.Paint();
      fill.setAntiAlias(true);
      fill.setColor(C.slashFill);
      fill.setAlphaf(fade * 0.55);
      g.drawPath(outer, fill);
      const first = pts[0] as [number, number, number];
      const last = pts[pts.length - 1] as [number, number, number];
      const inner = path(0.42);
      const coreGlow = Skia.Paint();
      coreGlow.setAntiAlias(true);
      coreGlow.setColor(C.slashCoreGlow);
      coreGlow.setAlphaf(fade * 0.9);
      coreGlow.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 4, true));
      g.drawPath(inner, coreGlow);
      const core = Skia.Paint();
      core.setAntiAlias(true);
      core.setAlphaf(fade);
      core.setShader(
        Skia.Shader.MakeLinearGradient(
          { x: first[0], y: first[1] },
          { x: last[0], y: last[1] },
          [C.slashA, C.slashB, C.slashC],
          [0, 0.5, 1],
          TileMode.Clamp,
        ),
      );
      g.drawPath(inner, core);
    }
  }
}
