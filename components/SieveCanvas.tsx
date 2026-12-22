"use client";

import { useEffect, useRef } from "react";

/**
 * The hero animation: loose ideas fall into the inception layer and become tasks, wait at the
 * "You approve" gate, run down the build / research / scan lanes, sometimes bounce back at
 * verify, wait at "You decide", then stack up as shipped work. Reduced motion shows one still frame.
 */
const LANES: [string, string][] = [
  ["build", "--cat-testing"],
  ["research", "--cat-research"],
  ["scan", "--info"],
];
const COLOR_VARS = ["--ink", "--ink-dim", "--ink-faint-text", "--line-strong", "--accent", "--critical", ...LANES.map((l) => l[1])];

type Part =
  | { k: "idea"; x: number; y: number; vy: number; ph: number }
  | { k: "task"; st: "toA" | "work" | "toB" | "ship"; x: number; y: number; l: number; back: boolean; tried: boolean; tx?: number; ty?: number; slot?: number };

export function SieveCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const cx = cv.getContext("2d");
    if (!cx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probe = document.createElement("i");
    probe.style.display = "none";
    cv.parentElement?.appendChild(probe);
    const C: Record<string, string> = {};
    const readColors = () => {
      for (const v of COLOR_VARS) {
        probe.style.color = `var(${v})`;
        C[v] = getComputedStyle(probe).color;
      }
    };

    let W = 0, H = 0, F0 = 0, F1 = 0, clock = 0, spawn = 0, charge = 0;
    let Y = { L1: 0, A: 0, L2: 0, B: 0, P: 0 };
    let LX: number[] = [];
    let parts: Part[] = [];
    let pile: (number | null)[] = [];
    let rip: { x: number; y: number; t: number; bad?: boolean }[] = [];
    const gate = { A: { open: 0, next: 1.6, every: 1.8 }, B: { open: 0, next: 2.4, every: 2.4 } };
    const perRow = () => Math.max(6, Math.floor((F1 - F0) / 11));

    const size = () => {
      const r = cv.getBoundingClientRect();
      const d = devicePixelRatio || 1;
      W = r.width;
      H = r.height;
      cv.width = W * d;
      cv.height = H * d;
      cx.setTransform(d, 0, 0, d, 0, 0);
      const gutter = W < 460 ? 92 : 132;
      F0 = gutter + 8;
      F1 = W - 6;
      Y = { L1: H * 0.2, A: H * 0.34, L2: H * 0.68, B: H * 0.8, P: H - 10 };
      LX = LANES.map((_, i) => F0 + ((i + 0.5) * (F1 - F0)) / 3);
      parts = [];
      pile = [];
    };

    const step = (dt: number) => {
      clock += dt;
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.16;
        parts.push({ k: "idea", x: F0 + Math.random() * (F1 - F0), y: -4, vy: 46 + Math.random() * 30, ph: Math.random() * 6 });
      }
      for (const g of Object.values(gate)) {
        g.open = Math.max(0, g.open - dt);
        g.next -= dt;
        if (g.next <= 0) {
          g.next = g.every;
          g.open = 0.45;
        }
      }
      rip = rip.filter((r) => (r.t += dt) < 0.6);
      const wait: Record<string, number> = {};
      const add: Part[] = [];
      parts = parts.filter((p) => {
        if (p.k === "idea") {
          p.y += p.vy * dt;
          p.x += Math.sin(clock * 2 + p.ph) * 12 * dt;
          if (p.y < Y.L1) return true;
          rip.push({ x: p.x, y: Y.L1, t: 0 });
          if (++charge >= 3) {
            charge = 0;
            const l = LX.reduce((b, x, i) => (Math.abs(x - p.x) < Math.abs(LX[b] - p.x) ? i : b), 0);
            add.push({ k: "task", st: "toA", x: p.x, y: Y.L1 + 6, l, back: false, tried: false });
          }
          return false;
        }
        p.x += (LX[p.l] - p.x) * Math.min(1, dt * 3);
        if (p.st === "toA" || p.st === "toB") {
          const g = p.st === "toA" ? "A" : "B";
          const n = (wait[g + p.l] = (wait[g + p.l] || 0) + 1);
          const stop = Y[g] - 9 - (n - 1) * 11;
          p.y = Math.min(stop, p.y + 70 * dt);
          if (gate[g].open > 0 && p.y >= stop - 1 && n === 1) {
            if (g === "A") p.st = "work";
            else {
              p.st = "ship";
              const i = pile.length, pr = perRow();
              p.tx = F0 + 4 + (i % pr) * 11;
              p.ty = Y.P - 4 - Math.floor(i / pr) * 11;
              p.slot = i;
              pile.push(null);
            }
          }
        } else if (p.st === "work") {
          p.y += (p.back ? -90 : 52) * dt;
          if (p.back && p.y < (Y.A + Y.L2) / 2) p.back = false;
          if (!p.back && p.y >= Y.L2 - 6) {
            if (!p.tried && Math.random() < 0.22) {
              p.tried = true;
              p.back = true;
              rip.push({ x: p.x, y: Y.L2, t: 0, bad: true });
            } else p.st = "toB";
          }
        } else if (p.tx !== undefined && p.ty !== undefined && p.slot !== undefined) {
          p.x += (p.tx - p.x) * Math.min(1, dt * 5);
          p.y += (p.ty - p.y) * Math.min(1, dt * 5);
          if (Math.abs(p.ty - p.y) < 1) {
            pile[p.slot] = p.l;
            return false;
          }
        }
        return true;
      });
      parts = parts.concat(add);
      if (pile.length >= perRow() * 3 && !parts.some((p) => p.k === "task" && p.st === "ship")) pile = [];
    };

    const text = (s: string, x: number, y: number, font: string, col: string, align: CanvasTextAlign = "left") => {
      cx.font = font;
      cx.fillStyle = col;
      cx.textAlign = align;
      cx.fillText(s, x, y);
    };
    const mesh = (y: number) => {
      cx.strokeStyle = C["--line-strong"];
      cx.lineWidth = 1.5;
      cx.beginPath();
      for (let x = F0; x < F1; x += 9) {
        cx.moveTo(x, y);
        cx.lineTo(x + 5, y);
        cx.moveTo(x + 4.5, y + 4);
        cx.lineTo(x + 9, y + 4);
      }
      cx.stroke();
    };
    const gateLine = (y: number, open: number) => {
      const o = Math.sin(Math.min(1, open / 0.45) * Math.PI) * 12;
      cx.strokeStyle = C["--accent"];
      cx.lineWidth = 3;
      cx.beginPath();
      let x = F0;
      for (const lx of LX) {
        cx.moveTo(x, y);
        cx.lineTo(lx - o, y);
        x = lx + o;
      }
      cx.lineTo(F1, y);
      cx.stroke();
    };

    const draw = () => {
      cx.clearRect(0, 0, W, H);
      const small = W < 460;
      const sans = getComputedStyle(cv).fontFamily;
      const f1 = `500 13px ${sans}`;
      const f2 = `400 12px ui-monospace, "SF Mono", monospace`;
      const labels: [string, string, number][] = [
        ["Ideas", "loose", 14],
        ["Inception", "plan you sign", Y.L1],
        ["You approve", "", Y.A],
        ["Agents work", "one task each", (Y.A + Y.L2) / 2 + 10],
        ["Verify", "evidence", Y.L2],
        ["You decide", "", Y.B],
        ["Shipped", "", Y.P - 6],
      ];
      for (const [a, b, y] of labels) {
        text(a, 0, y + 4, f1, a.startsWith("You") ? C["--accent"] : C["--ink"]);
        if (b && !small) text(b, 0, y + 20, f2, C["--ink-faint-text"]);
      }
      cx.strokeStyle = C["--line-strong"];
      cx.setLineDash([2, 5]);
      cx.lineWidth = 1;
      cx.beginPath();
      for (const x of LX) {
        cx.moveTo(x, Y.A + 8);
        cx.lineTo(x, Y.B - 8);
      }
      cx.stroke();
      cx.setLineDash([]);
      LANES.forEach(([n], i) => text(n, LX[i], Y.B + 22, f2, C["--ink-faint-text"], "center"));
      mesh(Y.L1);
      mesh(Y.L2);
      gateLine(Y.A, gate.A.open);
      gateLine(Y.B, gate.B.open);
      for (const r of rip) {
        cx.strokeStyle = r.bad ? C["--critical"] : C["--accent"];
        cx.globalAlpha = 1 - r.t / 0.6;
        cx.lineWidth = 1.5;
        cx.beginPath();
        cx.arc(r.x, r.y, 4 + r.t * 22, 0, Math.PI * 2);
        cx.stroke();
        cx.globalAlpha = 1;
      }
      for (const p of parts) {
        if (p.k === "idea") {
          cx.fillStyle = C["--ink-dim"];
          cx.beginPath();
          cx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          cx.fill();
          continue;
        }
        cx.fillStyle = p.back ? C["--critical"] : C[LANES[p.l][1]];
        const s = p.st === "work" && !p.back ? 8 + Math.sin(clock * 8 + p.l) * 1.2 : 8;
        cx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      const pr = perRow();
      pile.forEach((l, i) => {
        if (l === null) return;
        cx.fillStyle = C[LANES[l][1]];
        cx.fillRect(F0 + (i % pr) * 11, Y.P - 8 - Math.floor(i / pr) * 11, 8, 8);
      });
    };

    const boot = () => {
      readColors();
      size();
      for (let i = 0; i < 260; i++) step(0.05);
      draw();
    };
    const ro = new ResizeObserver(boot);
    ro.observe(cv);
    const recolor = () => {
      readColors();
      draw();
    };
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", recolor);
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let raf = 0, last = 0;
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000);
      last = t;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };
    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", recolor);
      probe.remove();
    };
  }, []);

  return (
    <div
      className="sieve"
      role="img"
      aria-label="Ideas fall into the inception layer and become tasks. You approve. Agents work them in lanes for build, research and scan. Verification sends some back. You decide, and the work ships."
    >
      <canvas ref={ref} />
    </div>
  );
}
