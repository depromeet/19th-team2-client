import {
  BlendMode,
  PaintStyle,
  type SkCanvas,
  Skia,
  type SkPaint,
  type SkPath,
  StrokeCap,
  StrokeJoin,
  TileMode,
} from "@shopify/react-native-skia";
import { MERRY_CHRISTMAS } from "@/features/mission/missions/handoffData";
import { color, ParticleBatch } from "@/features/mission/missions/skia";

/*
 * 트리 꾸미기 (핸드오프 tree.html)의 canvas 그리기를 Skia로 옮긴 것. 수치는 원본 그대로다.
 * 원본이 'lighter'(더하기)로 그려서 입자는 순서와 상관없이 한 번에 모아 그린다.
 */

const TAU = Math.PI * 2;
// 트리와 오너먼트가 같은 박자로 돈다: 같은 회전, 1.5초 반짝임
const SPIN = TAU / 14;
const TW = 1.5;
const HEAD_LOOP = TW * 3;
export const TREE_GOAL = 5;
const FLIGHT = 0.78;
const TURNS = 3.25;
const NT = 1900;
const ND = 260;
const NO = 2600;

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const gauss = () => {
  let u = 0;
  let v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
};
const easeOut = (t: number) => 1 - (1 - t) ** 3;

// 나선 트리 입자 (t: 0 꼭대기 ~ 1 바닥, a: 각도)
const tp = {
  t: new Float32Array(NT),
  a: new Float32Array(NT),
  dr: new Float32Array(NT),
  dy: new Float32Array(NT),
  sz: new Float32Array(NT),
  b: new Float32Array(NT),
  ph: new Float32Array(NT),
};
for (let i = 0; i < NT; i++) {
  const t = Math.random() ** 0.8;
  tp.t[i] = t;
  tp.a[i] = -t * TURNS * TAU + gauss() * 0.05;
  tp.dr[i] = gauss() * (0.012 + 0.05 * t);
  tp.dy[i] = gauss() * (0.004 + 0.022 * t);
  tp.sz[i] = rnd(0.6, 1.5);
  tp.b[i] = rnd(0.25, 0.85);
  tp.ph[i] = Math.random() * TAU;
}
const dust = {
  t: new Float32Array(ND),
  a: new Float32Array(ND),
  r: new Float32Array(ND),
  ph: new Float32Array(ND),
};
for (let i = 0; i < ND; i++) {
  dust.t[i] = Math.random();
  dust.a[i] = Math.random() * TAU;
  dust.r[i] = Math.sqrt(Math.random()) * 1.05;
  dust.ph[i] = Math.random() * TAU;
}
// 오너먼트: 위도를 고르게 뿌려 극이 밝게 빛난다
const sp = {
  x: new Float32Array(NO),
  y: new Float32Array(NO),
  z: new Float32Array(NO),
  b: new Float32Array(NO),
  ph: new Float32Array(NO),
};
for (let i = 0; i < NO; i++) {
  const lat = (Math.random() - 0.5) * Math.PI;
  const lon = Math.random() * TAU;
  const rr = 1 + gauss() * 0.018;
  sp.x[i] = Math.cos(lat) * Math.cos(lon) * rr;
  sp.y[i] = Math.sin(lat) * rr;
  sp.z[i] = Math.cos(lat) * Math.sin(lon) * rr;
  sp.b[i] = rnd(0.35, 1);
  sp.ph[i] = Math.random() * TAU;
}

const NOTES_COUNT = 5;
type Hung = { t: number; a: number; born: number };
type Flying = { x0: number; y0: number; r0: number; t: number; a: number; t0: number };
type Spark = { x: number; y: number; vx: number; vy: number; b: number; l: number; s: number };
type Trail = { t: number; a: number; dr: number; dy: number; b: number; l: number };
type Stroke = { pts: [number, number, number][]; len: number; start: number; path: SkPath };

export type TreeEvents = {
  /** 오너먼트를 던졌다 (휙 소리, 진동) */
  onThrow: () => void;
  /** n번째(1부터) 오너먼트가 걸렸다 */
  onHang: (count: number) => void;
  /** 다 걸고 마지막 화음이 울릴 때 */
  onFinale: () => void;
  /** 손글씨까지 다 그렸다 */
  onEnd: () => void;
};

const WHITE = color("#ffffff");
const CLEAR = color("rgba(255,255,255,0)");

export class TreeGame {
  private W = 1;
  private H = 1;
  private T = { cx: 0, top: 0, h: 1, R: 1 };
  private TP = { top: 0, bot: 0 };
  private TF = { top: 0, bot: 0 };
  private HD = { x: 0, y: 0, r: 1 };
  private promptTop = 0;
  private textTop = 0;
  private move = 0;
  private state: "play" | "finale" = "play";
  private hung: Hung[] = [];
  private flying: Flying | null = null;
  private held = { appear: -9, dx: 0, dy: 0 };
  private sparks: Spark[] = [];
  private trail: Trail[] = [];
  private writeAt = 0;
  private ended = false;
  private glowBoost = 0;
  private drag: { x0: number; y0: number; pts: { x: number; y: number; t: number }[] } | null =
    null;
  private strokes: Stroke[] = [];
  private total = 0;
  private k = 1;
  private batch = new ParticleBatch();
  private plus: SkPaint;
  private glow: SkPaint;
  private line: SkPaint;
  private ink: SkPaint;

  constructor(
    private events: TreeEvents,
    private reduce: boolean,
  ) {
    this.plus = Skia.Paint();
    this.plus.setBlendMode(BlendMode.Plus);
    this.glow = Skia.Paint();
    this.glow.setBlendMode(BlendMode.Plus);
    this.line = Skia.Paint();
    this.line.setAntiAlias(true);
    this.line.setBlendMode(BlendMode.Plus);
    this.line.setStyle(PaintStyle.Stroke);
    this.line.setColor(WHITE);
    this.ink = Skia.Paint();
    this.ink.setAntiAlias(true);
    this.ink.setStyle(PaintStyle.Stroke);
    this.ink.setStrokeCap(StrokeCap.Round);
    this.ink.setStrokeJoin(StrokeJoin.Round);
  }

  get hungCount() {
    return this.hung.length;
  }

  /** progressTop/Bottom: 진행 막대 위·아래, completionHeight: 완료 영역 높이 */
  layout(
    W: number,
    H: number,
    progressTop: number,
    progressBottom: number,
    completionHeight: number,
  ) {
    this.W = W;
    this.H = H;
    this.TP.top = Math.max(progressBottom + 64, H * 0.22);
    this.TP.bot = Math.max(this.TP.top + 180, H * 0.6);
    this.TF.top = Math.max(progressTop + 30, H * 0.16);
    this.TF.bot = Math.max(this.TF.top + 170, H * 0.52);
    // 마지막 손글씨가 완료 버튼 위에 오게 한다
    this.promptTop = H - completionHeight - 20;
    this.textTop = this.TF.bot + 44;
    this.setTree();
    this.HD.r = Math.min(W * 0.34, H * 0.19, 190);
    this.HD.x = W / 2;
    this.HD.y = H - this.HD.r * 0.32;
    if (this.strokes.length) this.buildText();
  }

  private setTree() {
    const { TP, TF, T } = this;
    const e = this.move * this.move * (3 - 2 * this.move);
    const top = TP.top + (TF.top - TP.top) * e;
    const bot = TP.bot + (TF.bot - TP.bot) * e;
    T.cx = this.W / 2;
    T.top = top;
    T.h = bot - top;
    T.R = Math.min((TP.bot - TP.top) * 0.4, this.W * 0.36) * (T.h / (TP.bot - TP.top));
  }

  private helix(t: number, a: number, rot: number, dr = 0, dy = 0) {
    const { T } = this;
    const r = T.R * (0.035 + 0.965 * t) * (1 + dr);
    const ph = a + rot;
    const x = r * Math.cos(ph);
    const z = r * Math.sin(ph);
    const p = 1 + z / (T.R * 5);
    return { x: T.cx + x * p, y: T.top + (t + dy) * T.h, z: z / Math.max(r, 1e-3), p };
  }

  private OR() {
    return this.T.h * 0.052;
  }

  private treePos(o: { t: number; a: number }, rot: number) {
    return this.helix(o.t, o.a, rot, 0.12, 0);
  }

  private sphere(
    cx: number,
    cy: number,
    r: number,
    rot: number,
    alpha: number,
    step: number,
    now: number,
    glow: number,
    g: SkCanvas,
  ) {
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    const px = Math.max(0.7, r * 0.0085);
    if (glow > 0) {
      this.glow.setShader(
        Skia.Shader.MakeRadialGradient(
          { x: cx, y: cy },
          r * 1.25,
          [color(`rgba(255,255,255,${(0.05 * glow * alpha).toFixed(3)})`), CLEAR],
          [0.2 / 1.25, 1],
          TileMode.Clamp,
        ),
      );
      g.drawRect({ x: cx - r * 1.3, y: cy - r * 1.3, width: r * 2.6, height: r * 2.6 }, this.glow);
    }
    for (let i = 0; i < NO; i += step) {
      const x = (sp.x[i] as number) * c - (sp.z[i] as number) * s;
      const z = (sp.x[i] as number) * s + (sp.z[i] as number) * c;
      const tw = 0.55 + 0.45 * Math.sin((now * TAU) / TW + (sp.ph[i] as number));
      const d = 0.38 + (0.62 * (z + 1)) / 2;
      const q = px * (0.75 + (0.5 * (z + 1)) / 2);
      this.batch.add(
        cx + x * r,
        cy - (sp.y[i] as number) * r,
        q,
        alpha * (sp.b[i] as number) * tw * d,
      );
    }
  }

  private now() {
    return performance.now() / 1000;
  }

  // ---- 입력: 아래 오너먼트를 위로 튕긴다 ----
  down(x: number, y: number) {
    const now = this.now();
    if (this.state !== "play" || this.flying || now - this.held.appear < 0.35) return;
    this.drag = { x0: x, y0: y, pts: [{ x, y, t: now * 1000 }] };
  }

  moveTo(x: number, y: number) {
    const drag = this.drag;
    if (!drag) return;
    const t = this.now() * 1000;
    drag.pts.push({ x, y, t });
    while (drag.pts.length > 2 && t - (drag.pts[0]?.t ?? t) > 140) drag.pts.shift();
    this.held.dx = clamp((x - drag.x0) * 0.3, -40, 40);
    this.held.dy = clamp((y - drag.y0) * 0.3, -60, 24);
  }

  up(x: number, y: number) {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    const a = drag.pts[0];
    if (!a) return;
    const t = this.now() * 1000;
    const dt = Math.max(16, t - a.t);
    const vx = (x - a.x) / dt;
    const vy = (y - a.y) / dt;
    if (vy < -0.3 && a.y - y > 14) this.throwIt(vx, vy);
  }

  cancel() {
    this.drag = null;
  }

  private throwIt(vx: number, vy: number) {
    const { T, HD, held } = this;
    const now = this.now();
    const speed = Math.hypot(vx, vy);
    const ang = clamp(Math.atan2(vx, -vy), -0.65, 0.65);
    const s = clamp((speed - 0.35) / 2, 0, 1);
    let t = clamp(0.86 - 0.58 * s + rnd(-0.05, 0.05), 0.2, 0.9);
    const ty = T.top + t * T.h;
    const xa = HD.x + held.dx + Math.tan(ang) * (HD.y - ty) * 0.95;
    const r = T.R * (0.035 + 0.965 * t) * 1.12;
    const u = clamp((xa - T.cx) / r, -0.86, 0.86);
    const rotL = SPIN * (now + FLIGHT);
    // 걸릴 때 앞쪽에 오도록
    let a = Math.acos(u) - rotL;
    // 이미 걸린 오너먼트와 조금 떨어뜨린다
    for (let k = 0; k < 12; k++) {
      const P = this.helix(t, a, 0, 0.12);
      const bad = this.hung.some((o) => {
        const Q = this.helix(o.t, o.a, 0, 0.12);
        return (
          Math.hypot(
            P.x - Q.x,
            P.y - Q.y,
            P.z * T.R * (0.035 + 0.965 * t) - Q.z * T.R * (0.035 + 0.965 * o.t),
          ) <
          this.OR() * 3
        );
      });
      if (!bad) break;
      if (k % 2) t = clamp(t + (t < 0.55 ? 0.07 : -0.07), 0.18, 0.9);
      else a += (Math.random() < 0.5 ? -1 : 1) * 0.45;
    }
    this.flying = { x0: HD.x + held.dx, y0: HD.y + held.dy, r0: HD.r, t, a, t0: now };
    held.dx = 0;
    held.dy = 0;
    held.appear = now + FLIGHT * 0.55;
    this.events.onThrow();
  }

  private land(now: number) {
    const f = this.flying;
    if (!f) return;
    this.flying = null;
    this.hung.push({ t: f.t, a: f.a, born: now });
    const P = this.treePos(f, SPIN * now);
    for (let i = 0; i < 26; i++) {
      const an = Math.random() * TAU;
      const v = rnd(30, 120);
      this.sparks.push({
        x: P.x,
        y: P.y,
        vx: Math.cos(an) * v,
        vy: Math.sin(an) * v - 20,
        b: now,
        l: rnd(0.5, 1.1),
        s: rnd(0.8, 1.8),
      });
    }
    this.events.onHang(Math.min(this.hung.length, NOTES_COUNT));
    if (this.hung.length >= TREE_GOAL) {
      this.state = "finale";
      this.events.onFinale();
      this.writeAt = now + 1.2;
    }
  }

  // ---- Merry Christmas 손글씨 ----
  private buildText() {
    const l1 = MERRY_CHRISTMAS.l1;
    const l2 = MERRY_CHRISTMAS.l2;
    const k = Math.min(
      (this.W * 0.8) / l2.w,
      1.15,
      Math.max(0.45, (this.promptTop - 72 - this.textTop) / 164),
    );
    this.k = k;
    this.strokes = [];
    this.total = 0;
    const base1 = this.textTop + 64 * k;
    const base2 = base1 + 100 * k;
    const cx = this.W / 2;
    for (const [L, base] of [
      [l1, base1],
      [l2, base2],
    ] as const) {
      const ox = cx - (L.w * k) / 2;
      const oy = base + 36.4 * k;
      for (const arr of L.strokes) {
        const pts: [number, number, number][] = [];
        let len = 0;
        const path = Skia.PathBuilder.Make();
        for (let i = 0; i < arr.length; i += 2) {
          const x = ox + (arr[i] as number) * k;
          const y = oy + (arr[i + 1] as number) * k;
          const p = pts[pts.length - 1];
          if (p) {
            len += Math.hypot(x - p[0], y - p[1]);
            path.lineTo(x, y);
          } else path.moveTo(x, y);
          pts.push([x, y, len]);
        }
        this.strokes.push({ pts, len, start: this.total, path: path.build() });
        this.total += len;
      }
    }
  }

  private drawText(g: SkCanvas, now: number) {
    const dur = 3.8;
    const e = clamp((now - this.writeAt) / dur, 0, 1);
    const pos = e * this.total;
    let head: [number, number] | null = null;
    // 그리는 중인 획만 매 프레임 새로 만들고, 다 그린 획은 만들어 둔 경로를 쓴다
    const paths: SkPath[] = [];
    for (const s of this.strokes) {
      if (pos <= s.start) break;
      const lim = pos - s.start;
      if (lim >= s.len) {
        paths.push(s.path);
        if (e < 1 && lim < s.len + 1) {
          const last = s.pts[s.pts.length - 1];
          if (last) head = [last[0], last[1]];
        }
        continue;
      }
      const b = Skia.PathBuilder.Make();
      let prev: [number, number, number] | null = null;
      for (const p of s.pts) {
        if (p[2] <= lim) {
          if (!prev) b.moveTo(p[0], p[1]);
          else b.lineTo(p[0], p[1]);
          prev = p;
        } else {
          if (prev) {
            const f = (lim - prev[2]) / Math.max(1e-3, p[2] - prev[2]);
            const x = prev[0] + (p[0] - prev[0]) * f;
            const y = prev[1] + (p[1] - prev[1]) * f;
            b.lineTo(x, y);
            head = [x, y];
          }
          break;
        }
      }
      paths.push(b.build());
    }
    const ink = this.ink;
    for (const pass of [0, 1]) {
      ink.setStrokeWidth(pass ? Math.max(1.4, 1.9 * this.k) : Math.max(4, 6 * this.k));
      ink.setColor(WHITE);
      ink.setAlphaf(pass ? 0.95 : 0.12);
      for (const p of paths) g.drawPath(p, ink);
    }
    if (head && e < 1) {
      const [hx, hy] = head;
      const paint = Skia.Paint();
      paint.setShader(
        Skia.Shader.MakeRadialGradient(
          { x: hx, y: hy },
          14,
          [color("rgba(255,255,255,0.9)"), CLEAR],
          null,
          TileMode.Clamp,
        ),
      );
      g.drawRect({ x: hx - 14, y: hy - 14, width: 28, height: 28 }, paint);
      for (let i = 0; i < 2; i++)
        this.sparks.push({
          x: hx + gauss() * 2,
          y: hy + gauss() * 2,
          vx: gauss() * 14,
          vy: rnd(6, 30),
          b: now,
          l: rnd(0.6, 1.2),
          s: rnd(0.6, 1.4),
        });
    } else if (e >= 1 && Math.random() < 0.35) {
      const s = this.strokes[Math.floor(Math.random() * this.strokes.length)];
      const p = s?.pts[Math.floor(Math.random() * s.pts.length)];
      if (p)
        this.sparks.push({
          x: p[0],
          y: p[1],
          vx: 0,
          vy: rnd(4, 14),
          b: now,
          l: rnd(0.6, 1.1),
          s: rnd(0.6, 1.3),
        });
    }
    if (e >= 1 && !this.ended && now - this.writeAt > dur + 1.4) {
      this.ended = true;
      this.events.onEnd();
    }
  }

  // ---- 한 프레임 ----
  frame(g: SkCanvas, now: number, dt: number): boolean {
    const { T, HD, held, batch } = this;
    const rot = SPIN * now;
    if (this.state === "finale") {
      this.glowBoost = Math.min(1, this.glowBoost + dt / 1.2);
      if (this.move < 1) {
        this.move = Math.min(1, this.move + dt / 1.1);
        this.setTree();
      }
    }
    const black = Skia.Paint();
    black.setColor(color("#000000"));
    g.drawRect({ x: 0, y: 0, width: this.W, height: this.H }, black);
    const lift = 1 + 0.7 * this.glowBoost;

    // 원뿔 안의 먼지
    for (let i = 0; i < ND; i++) {
      const t = dust.t[i] as number;
      const r = T.R * (0.035 + 0.965 * t) * (dust.r[i] as number);
      const ph = (dust.a[i] as number) + rot;
      const x = r * Math.cos(ph);
      const z = (r * Math.sin(ph)) / Math.max(T.R, 1);
      batch.add(
        T.cx + x,
        T.top + t * T.h,
        1,
        (0.08 + 0.1 * (z + 1)) *
          (0.5 + 0.5 * Math.sin((now * TAU) / TW + (dust.ph[i] as number))) *
          lift,
      );
    }
    // 나선 몸통
    for (let i = 0; i < NT; i++) {
      const P = this.helix(
        tp.t[i] as number,
        tp.a[i] as number,
        rot,
        tp.dr[i] as number,
        tp.dy[i] as number,
      );
      const tw = 0.55 + 0.45 * Math.sin((now * TAU) / TW + (tp.ph[i] as number));
      const d = 0.18 + 0.82 * ((P.z + 1) / 2) ** 1.6;
      batch.add(P.x, P.y, (tp.sz[i] as number) * P.p, (tp.b[i] as number) * tw * d * 0.75 * lift);
    }
    // 나선을 타고 내려가며 꼬리를 남기는 혜성
    for (let k = 0; k < 3; k++) {
      const s = (now / HEAD_LOOP + k / 3) % 1;
      if (!this.reduce)
        for (let j = 0; j < 3; j++)
          this.trail.push({
            t: s,
            a: -s * TURNS * TAU + gauss() * 0.04,
            dr: gauss() * 0.03,
            dy: gauss() * 0.006,
            b: now,
            l: rnd(0.7, 1.3),
          });
      const P = this.helix(s, -s * TURNS * TAU, rot);
      if (P.z > -0.2) {
        const al = (0.35 + (0.65 * (P.z + 1)) / 2) * lift;
        this.glow.setShader(
          Skia.Shader.MakeRadialGradient(
            { x: P.x, y: P.y },
            7,
            [color(`rgba(255,255,255,${Math.min(1, 0.9 * al).toFixed(3)})`), CLEAR],
            null,
            TileMode.Clamp,
          ),
        );
        g.drawRect({ x: P.x - 7, y: P.y - 7, width: 14, height: 14 }, this.glow);
      }
    }
    this.trail = this.trail.filter((p) => {
      const age = (now - p.b) / p.l;
      if (age >= 1) return false;
      const P = this.helix(p.t, p.a, rot, p.dr, p.dy + age * 0.01);
      batch.add(P.x, P.y, 1.4, (1 - age) * (0.25 + (0.75 * (P.z + 1)) / 2) * 0.9 * lift);
      return true;
    });
    // 꼭대기 별 (마지막에 밝아진다)
    {
      const x = T.cx;
      const y = T.top - 6;
      const a = 0.35 + 0.6 * this.glowBoost;
      const rr = 5 + 6 * this.glowBoost;
      this.glow.setShader(
        Skia.Shader.MakeRadialGradient(
          { x, y },
          rr * 2.2,
          [color(`rgba(255,255,255,${a.toFixed(3)})`), CLEAR],
          null,
          TileMode.Clamp,
        ),
      );
      g.drawRect(
        { x: x - rr * 2.2, y: y - rr * 2.2, width: rr * 4.4, height: rr * 4.4 },
        this.glow,
      );
      this.line.setStrokeWidth(1);
      this.line.setAlphaf(0.5 * a);
      g.drawLine(x - rr * 1.6, y, x + rr * 1.6, y, this.line);
      g.drawLine(x, y - rr * 1.6, x, y + rr * 1.6, this.line);
    }
    // 걸린 오너먼트 (뒤에서 앞으로)
    const OR = this.OR();
    const hs = this.hung.map((o) => ({ o, P: this.treePos(o, rot) })).sort((a, b) => a.P.z - b.P.z);
    for (const { o, P } of hs) {
      const pop = clamp((now - o.born) / 0.4, 0, 1);
      const sc = 1 + 0.35 * (1 - easeOut(pop)) * (pop < 1 ? 1 : 0);
      const r = OR * P.p * sc;
      const al = (0.35 + (0.65 * (P.z + 1)) / 2) * Math.min(1, lift);
      // 실
      const thread = Skia.Paint();
      thread.setBlendMode(BlendMode.Plus);
      thread.setColor(WHITE);
      thread.setAlphaf(0.25 * al);
      g.drawRect({ x: P.x - 0.4, y: P.y - r - OR * 0.7, width: 0.8, height: OR * 0.7 }, thread);
      this.sphere(P.x, P.y, r, rot + o.a, al, 6, now, 1 + this.glowBoost, g);
    }
    // 날아가는 오너먼트
    const fl = this.flying;
    if (fl) {
      const s = clamp((now - fl.t0) / FLIGHT, 0, 1);
      const P = this.treePos(fl, rot);
      const e1 = 1 - (1 - s) ** 1.6;
      const e2 = s ** 0.8;
      const r1 = OR * P.p;
      const r = 1 / ((1 - e2) / fl.r0 + e2 / r1);
      const x = fl.x0 + (P.x - fl.x0) * e1;
      const y = fl.y0 + (P.y - fl.y0) * e1 - Math.sin(Math.PI * s) * Math.min(this.H * 0.09, 70);
      for (let j = 0; j < 3; j++)
        this.sparks.push({
          x: x + gauss() * r * 0.3,
          y: y + gauss() * r * 0.3,
          vx: gauss() * 10,
          vy: gauss() * 10 + 15,
          b: now,
          l: rnd(0.35, 0.8),
          s: rnd(0.6, 1.6),
        });
      this.sphere(x, y, r, rot + s * TAU * 1.5, 1, r > 70 ? 1 : r > 30 ? 3 : 6, now, 1, g);
      if (s >= 1) this.land(now);
    }
    // 손에 든 오너먼트 (화면 아래로 조금 잘린다)
    if (this.state === "play" && this.hung.length + (this.flying ? 1 : 0) < TREE_GOAL) {
      const ap = clamp((now - held.appear) / 0.55, 0, 1);
      const e = easeOut(ap);
      if (!this.drag) {
        held.dx *= 0.85;
        held.dy *= 0.85;
      }
      const bob = Math.sin(now * 1.3) * 3;
      const y = HD.y + held.dy + bob + (1 - e) * HD.r * 1.4;
      if (ap > 0) this.sphere(HD.x + held.dx, y, HD.r, rot, e, 1, now, 1.2, g);
    }
    // 불꽃
    this.sparks = this.sparks.filter((p) => {
      const age = (now - p.b) / p.l;
      if (age >= 1) return false;
      const t = now - p.b;
      batch.add(p.x + p.vx * t, p.y + p.vy * t + 18 * t * t, p.s, (1 - age) * 0.9);
      return true;
    });
    batch.flush(g, this.plus);

    // 마지막: 손글씨
    if (this.state === "finale" && now >= this.writeAt) {
      if (!this.strokes.length) this.buildText();
      this.drawText(g, now);
    }
    return true;
  }
}
