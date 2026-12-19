import {
  ClipOp,
  PaintStyle,
  type SkCanvas,
  type SkImage,
  Skia,
  type SkPaint,
  type SkPicture,
  StrokeCap,
  TileMode,
} from "@shopify/react-native-skia";
import { color, recordPicture } from "@/features/mission/missions/skia";

/*
 * 뽁뽁이 (핸드오프 pop.html)의 canvas 그리기를 Skia로 옮긴 것. 수치는 원본 그대로다.
 * 버블 텍스처는 한 장(128px 타일 24개, 6열)에서 잘라 쓴다.
 */

const TN = 24;
const TS = 128;
const TC = 6;
const TAU = Math.PI * 2;
const R = 30.5;
const SPACING = 64;
const ROW = SPACING * 0.866;
const ease = (t: number) => 1 - (1 - t) ** 3;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const DEG = 180 / Math.PI;

/** 터진 자국이 매번 같도록 버블마다 고정된 난수 */
function seeded(n: number) {
  let x = (n * 2654435761) >>> 0 || 1;
  return () => {
    x = (x ^ (x << 13)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ (x << 5)) >>> 0;
    return x / 4294967296;
  };
}

type Cell = {
  i: number;
  x: number;
  y: number;
  r: number;
  tex: number;
  ptex: number;
  rot: number;
  flip: number;
  popped: boolean;
  /** 12%는 한 번 눌러서는 안 터진다 */
  stub: boolean;
  /** 화면 안에 60% 이상 보여서 세는 버블인지 */
  n: boolean;
  /** 가장자리에서 잘린 버블은 흐리게 */
  a: number;
};

type Anim = { c: Cell; t: number; d: number; type: "pop" | "squish"; seed: number };

export type PopTap =
  | { kind: "none" }
  | { kind: "squish"; x: number; y: number }
  | { kind: "pop"; count: number; total: number };

const C = {
  bg0: color("#1a1a1c"),
  bg1: color("#121213"),
  bg2: color("#0d0d0e"),
  faceBase: color("#10131a"),
  shadowBase: color("#0c0f14"),
  shadow: color("rgba(0,0,0,0.65)"),
  hiA: color("rgba(255,255,255,0.26)"),
  hiB: color("rgba(255,255,255,0.06)"),
  hiC: color("rgba(255,255,255,0)"),
  shadeA: color("rgba(0,0,0,0)"),
  shadeB: color("rgba(0,0,0,0.42)"),
  rimA: color("rgba(255,255,255,0.8)"),
  rimB: color("rgba(255,255,255,0.22)"),
  rimC: color("rgba(255,255,255,0.1)"),
  spec: color("rgba(255,255,255,0.6)"),
  poppedBase: color("#0d1016"),
  poppedVeil: color("rgba(6,8,12,0.38)"),
  crackDark: color("rgba(0,0,0,0.35)"),
  crackLight: color("rgba(220,230,240,0.16)"),
  hole: color("rgba(2,3,5,0.85)"),
  holeRim: color("rgba(230,236,242,0.35)"),
  poppedRim: color("rgba(255,255,255,0.14)"),
  accent: color("#b89cff"),
  white: color("#ffffff"),
  squishBase: color("#0f1218"),
  black: color("#000000"),
};

export class PopGame {
  private cells: Cell[] = [];
  private anims: Anim[] = [];
  private base: SkPicture | null = null;
  private W = 1;
  private H = 1;
  private paint: SkPaint;
  private stroke: SkPaint;
  private imagePaint: SkPaint;
  private finished = false;

  constructor(private tex: SkImage) {
    this.paint = Skia.Paint();
    this.paint.setAntiAlias(true);
    this.stroke = Skia.Paint();
    this.stroke.setAntiAlias(true);
    this.stroke.setStyle(PaintStyle.Stroke);
    this.imagePaint = Skia.Paint();
    this.imagePaint.setAntiAlias(true);
  }

  /** top: 진행 막대 아래 (막대 bottom + 18) */
  layout(W: number, H: number, top: number) {
    this.W = W;
    this.H = H;
    const x0 = (W / 2) % SPACING;
    const rnd = Math.random;
    this.cells = [];
    let i = 0;
    for (let rw = 0; ; rw++) {
      const y = top + R + rw * ROW;
      if (y > H + R) break;
      for (let x = x0 + (rw % 2 ? SPACING / 2 : 0) - SPACING; x < W + R; x += SPACING) {
        if (x < -R + 2) continue;
        this.cells.push({
          i: i++,
          x,
          y,
          r: R,
          tex: Math.floor(rnd() * TN),
          ptex: Math.floor(rnd() * TN),
          rot: rnd() * TAU,
          flip: rnd() < 0.5 ? -1 : 1,
          popped: false,
          stub: rnd() < 0.12,
          ...this.vis(x, y, R, top),
        });
      }
    }
    this.renderBase();
  }

  get total() {
    return this.cells.filter((c) => c.n).length;
  }

  private vis(x: number, y: number, r: number, top: number) {
    const fx = clamp01((Math.min(x + r, this.W) - Math.max(x - r, 0)) / (2 * r));
    const fy = clamp01((Math.min(y + r, this.H) - Math.max(y - r, top - r * 0.2)) / (2 * r));
    const fr = fx * fy;
    return { n: fr >= 0.6, a: fr >= 0.9 ? 1 : 0.14 + 0.86 * clamp01((fr - 0.08) / 0.82) ** 1.6 };
  }

  tap(x: number, y: number, now: number): PopTap {
    if (this.finished) return { kind: "none" };
    let hit: Cell | null = null;
    let bd = 1e9;
    for (const c of this.cells) {
      if (!c.n) continue;
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < c.r * 1.02 && d < bd) {
        bd = d;
        hit = c;
      }
    }
    if (!hit || hit.popped) return { kind: "none" };
    if (hit.stub) {
      hit.stub = false;
      this.anims.push({ c: hit, t: now, d: 0.26, type: "squish", seed: 0 });
      return { kind: "squish", x, y };
    }
    hit.popped = true;
    this.renderBase();
    this.anims.push({ c: hit, t: now, d: 0.34, type: "pop", seed: Math.random() * TAU });
    const real = this.cells.filter((c) => c.n);
    const count = real.filter((c) => c.popped).length;
    if (count === real.length) this.finished = true;
    return { kind: "pop", count, total: real.length };
  }

  /** 한 프레임. 움직이는 게 없으면 false (다음 탭까지 쉰다) */
  frame(canvas: SkCanvas, now: number): boolean {
    if (this.base) canvas.drawPicture(this.base);
    for (const a of this.anims) {
      const c = a.c;
      const p = Math.min(1, (now - a.t) / a.d);
      const { x, y, r } = c;
      if (a.type === "pop") {
        if (p < 0.4) {
          const q = p / 0.4;
          this.withAlpha(canvas, 1 - q, () => this.face(canvas, c, 1 - 0.16 * ease(q)));
        }
        const s = this.stroke;
        s.setShader(null);
        s.setColor(C.accent);
        s.setAlphaf((1 - p) * 0.85);
        s.setStrokeWidth(3 * (1 - p) + 0.5);
        canvas.drawCircle(x, y, r * (1 + 0.5 * ease(p)), s);
        const f = this.paint;
        f.setShader(null);
        for (let k = 0; k < 8; k++) {
          const an = a.seed + (k * TAU) / 8;
          const d = r * (0.7 + 0.9 * ease(p));
          f.setColor(k % 2 ? C.white : C.accent);
          f.setAlphaf(1 - p);
          canvas.drawCircle(
            x + Math.cos(an) * d,
            y + Math.sin(an) * d + 18 * p * p,
            ((2.6 * (1 - p) + 0.6) * r) / 40,
            f,
          );
        }
      } else {
        const q = Math.sin(p * Math.PI);
        const f = this.paint;
        f.setShader(null);
        f.setColor(C.squishBase);
        canvas.drawCircle(x, y, r + 1, f);
        this.face(canvas, c, 1 - 0.1 * q);
        f.setColor(C.black);
        f.setAlphaf(0.4 * q);
        canvas.drawCircle(x, y, r * (1 - 0.1 * q), f);
      }
    }
    this.anims = this.anims.filter((a) => now - a.t < a.d);
    return this.anims.length > 0;
  }

  private renderBase() {
    this.base = recordPicture((g) => {
      const { W, H } = this;
      const f = this.paint;
      f.setAlphaf(1);
      f.setShader(
        Skia.Shader.MakeRadialGradient(
          { x: W * 0.5, y: H * 0.28 },
          Math.max(W, H) * 0.9,
          [C.bg0, C.bg1, C.bg2],
          [0, 0.55, 1],
          TileMode.Clamp,
        ),
      );
      g.drawRect({ x: 0, y: 0, width: W, height: H }, f);
      f.setShader(null);
      for (const c of this.cells) this.withAlpha(g, c.a, () => this.drawCell(g, c));
    });
  }

  private withAlpha(g: SkCanvas, alpha: number, draw: () => void) {
    if (alpha >= 0.999) {
      draw();
      return;
    }
    const layer = Skia.Paint();
    layer.setAlphaf(alpha);
    g.saveLayer(layer);
    draw();
    g.restore();
  }

  private texAt(
    g: SkCanvas,
    k: number,
    x: number,
    y: number,
    r: number,
    rot: number,
    flip: number,
    scale = 1,
    alpha = 1,
  ) {
    const sx = (k % TC) * TS;
    const sy = Math.floor(k / TC) * TS;
    const d = r * 2.04 * scale;
    g.save();
    g.translate(x, y);
    g.rotate(rot * DEG, 0, 0);
    g.scale(flip, 1);
    this.imagePaint.setAlphaf(alpha);
    g.drawImageRect(
      this.tex,
      { x: sx, y: sy, width: TS, height: TS },
      { x: -d / 2, y: -d / 2, width: d, height: d },
      this.imagePaint,
    );
    g.restore();
  }

  private clipCircle(g: SkCanvas, x: number, y: number, r: number) {
    g.clipRRect(
      Skia.RRectXY({ x: x - r, y: y - r, width: 2 * r, height: 2 * r }, r, r),
      ClipOp.Intersect,
      true,
    );
  }

  private face(g: SkCanvas, c: Cell, sc = 1) {
    const { x, y, r } = c;
    const Rr = r * sc;
    const f = this.paint;
    const box = { x: x - Rr, y: y - Rr, width: 2 * Rr, height: 2 * Rr };
    g.save();
    this.clipCircle(g, x, y, Rr);
    f.setShader(null);
    f.setColor(C.faceBase);
    g.drawRect(box, f);
    this.texAt(g, c.tex, x, y, Rr, c.rot, c.flip);
    f.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: x - 0.35 * Rr, y: y - 0.45 * Rr },
        Rr * 1.05,
        [C.hiA, C.hiB, C.hiC],
        [0, 0.45, 1],
        TileMode.Clamp,
      ),
    );
    g.drawRect(box, f);
    // 원본은 안쪽 반지름 .45R → 바깥 1.15R 그라데이션. 같은 중심이라 비율로 옮긴다
    f.setShader(
      Skia.Shader.MakeRadialGradient(
        { x: x + 0.15 * Rr, y: y + 0.25 * Rr },
        Rr * 1.15,
        [C.shadeA, C.shadeB],
        [0.45 / 1.15, 1],
        TileMode.Clamp,
      ),
    );
    g.drawRect(box, f);
    f.setShader(null);
    g.restore();

    const s = this.stroke;
    s.setAlphaf(1);
    s.setStrokeWidth(1.3);
    s.setShader(
      Skia.Shader.MakeLinearGradient(
        { x: x - Rr, y: y - Rr },
        { x: x + Rr, y: y + Rr },
        [C.rimA, C.rimB, C.rimC],
        [0, 0.6, 1],
        TileMode.Clamp,
      ),
    );
    g.drawCircle(x, y, Rr - 0.65, s);
    s.setShader(null);

    g.save();
    g.translate(x - 0.42 * Rr, y - 0.5 * Rr);
    g.rotate(-0.65 * DEG, 0, 0);
    f.setColor(C.spec);
    g.drawOval({ x: -0.17 * Rr, y: -0.075 * Rr, width: 0.34 * Rr, height: 0.15 * Rr }, f);
    g.restore();
  }

  private drawCell(g: SkCanvas, c: Cell) {
    const { x, y, r } = c;
    const f = this.paint;
    if (!c.popped) {
      const shadow = Skia.Paint();
      shadow.setAntiAlias(true);
      shadow.setColor(C.shadowBase);
      shadow.setImageFilter(
        Skia.ImageFilter.MakeDropShadow(0, r * 0.14, (r * 0.45) / 2, (r * 0.45) / 2, C.shadow),
      );
      g.drawCircle(x, y, r * 0.98, shadow);
      this.face(g, c, 1);
      return;
    }
    const rnd = seeded(c.i * 131 + 7);
    const Rr = r * 0.95;
    const box = { x: x - Rr, y: y - Rr, width: 2 * Rr, height: 2 * Rr };
    g.save();
    this.clipCircle(g, x, y, Rr);
    f.setShader(null);
    f.setColor(C.poppedBase);
    g.drawRect(box, f);
    this.texAt(g, c.ptex, x, y, Rr, rnd() * TAU, rnd() < 0.5 ? -1 : 1, 1.15, 0.5);
    f.setColor(C.poppedVeil);
    g.drawRect(box, f);
    const hx = x + (rnd() - 0.5) * Rr * 0.6;
    const hy = y + (rnd() - 0.5) * Rr * 0.6;
    const s = this.stroke;
    s.setShader(null);
    s.setStrokeCap(StrokeCap.Round);
    for (let k = 0; k < 3; k++) {
      const an = rnd() * TAU;
      const ex = x + Math.cos(an) * Rr * 1.05;
      const ey = y + Math.sin(an) * Rr * 1.05;
      const qx = (hx + ex) / 2 + (rnd() - 0.5) * Rr * 0.5;
      const qy = (hy + ey) / 2 + (rnd() - 0.5) * Rr * 0.5;
      s.setColor(C.crackDark);
      s.setStrokeWidth(3);
      g.drawPath(Skia.PathBuilder.Make().moveTo(hx, hy).quadTo(qx, qy, ex, ey).build(), s);
      s.setColor(C.crackLight);
      s.setStrokeWidth(1);
      g.drawPath(
        Skia.PathBuilder.Make()
          .moveTo(hx + 1, hy - 1)
          .quadTo(qx + 1, qy - 1, ex + 1, ey - 1)
          .build(),
        s,
      );
    }
    const hole = Skia.PathBuilder.Make();
    for (let k = 0; k <= 8; k++) {
      const an = (k / 8) * TAU;
      const rr = ((2 + rnd() * 2.5) * r) / 40;
      const px = hx + Math.cos(an) * rr * 1.6;
      const py = hy + Math.sin(an) * rr;
      if (k) hole.lineTo(px, py);
      else hole.moveTo(px, py);
    }
    hole.close();
    const holePath = hole.build();
    f.setColor(C.hole);
    g.drawPath(holePath, f);
    s.setColor(C.holeRim);
    s.setStrokeWidth(0.8);
    g.drawPath(holePath, s);
    s.setStrokeCap(StrokeCap.Butt);
    g.restore();
    s.setColor(C.poppedRim);
    s.setStrokeWidth(1.2);
    g.drawCircle(x, y, Rr, s);
  }
}
