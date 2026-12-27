"use client";
import { useEffect, useRef, useState } from "react";
type G = { r: (x: number, y: number, c?: string, w?: number, h?: number) => void; say: (s: string) => void; v: number; t: number };
const Y = "#ffcf7a", B = "#6fc3ff", P = "#c9a6ff", D = "#7c2638";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const rnd = (i: number) => Math.abs(Math.sin(i * 91.7) * 4375) % 1;
const plot = (g: G, f: (u: number) => number, c = Y) => range(200).forEach(i => g.r(20 + i, 110 - f(i / 199) * 90, c, 2, 2));
const ions = (g: G) => range(28).forEach(i => g.r(20 + (i % 7) * 33, 22 + Math.floor(i / 7) * 28, D, 7, 7));
const electrons = (g: G, n: number, dx: number, c = B) => range(n).forEach(i => g.r((rnd(i) * 240 + g.t * dx + Math.sin(g.t * 3 + i) * 5 + 2400) % 240, 10 + rnd(i + 50) * 105, c, 4, 4));
const lines = (g: G, expel: number) => range(11).forEach(l => range(50).forEach(i => { const u = i / 49 * 2 - 1, s = (l - 5) / 5; g.r(120 + s * 75 + Math.sign(s || 1) * expel * 45 * Math.exp(-u * u * 9) * (1.2 - Math.abs(s)), (i * 2.6 + g.t * 15) % 130, Y, 1, 2); }));
export const DEMOS: Record<string, [string, (g: G) => void]> = {
"Free electron theory": ["Electric field", g => { ions(g); electrons(g, 30, g.v); g.say(g.v ? "Electrons drift: a current flows" : "Random motion: no net current"); }],
"Kronig-Penney model": ["Barrier strength", g => { range(3).forEach(b => { const gap = g.v * .15; g.r(60, 10 + b * 40 + gap / 2, P, 120, 32 - gap); }); g.say("Allowed bands (purple), forbidden gaps between"); }],
"Density of states": ["Energy", g => { plot(g, u => Math.sqrt(u)); range(g.v * 2).forEach(i => g.r(20 + i, 111 - Math.sqrt(i / 199) * 90, P, 1, Math.sqrt(i / 199) * 90)); g.say("g(E) ∝ √E"); }],
"Fermi level": ["Temperature", g => { plot(g, u => 1 / (1 + Math.exp((u - .5) * 200 / (2 + g.v)))); g.r(120, 15, D, 1, 100); g.say("f(EF) stays 0.5; heating smooths the step"); }],
"Direct and indirect gaps": ["Shift of band edge", g => { const s = g.v / 250; plot(g, u => .65 + (u - .5 - s) ** 2, B); plot(g, u => .35 - (u - .5) ** 2, P); g.say(g.v < 5 ? "Direct: photon alone" : "Indirect: phonon also needed"); }],
"Intrinsic": ["Temperature", g => { g.r(0, 10, "#243a55", 240, 30); g.r(0, 90, "#3b2450", 240, 30); range(Math.floor(g.v / 4)).forEach(i => { const x = rnd(i) * 230; g.r(x, 18 + rnd(i + 9) * 14, B, 5, 5); g.r(x, 100, Y, 5, 5); }); g.say("Electrons (blue) = holes (gold)"); }],
"Doping": ["p-type ← → n-type", g => { ions(g); const n = g.v - 50; electrons(g, Math.abs(n), n > 0 ? 25 : -25, n > 0 ? B : Y); g.say(n > 0 ? "n-type: donor electrons" : n < 0 ? "p-type: holes" : "Intrinsic"); }],
"Law of mass action": ["Raise n", g => { const n = 2 ** ((g.v - 50) / 25); g.r(60, 110 - n * 23, B, 40, n * 23); g.r(140, 110 - 23 / n, Y, 40, 23 / n); g.say(`n = ${n.toFixed(2)} ni, p = ${(1 / n).toFixed(2)} ni, np = ni²`); }],
"Drift and diffusion": ["Electric field", g => { const s = (g.t % 5) / 5; range(60).forEach(i => g.r(30 + (rnd(i) - .5) * s * 150 + g.v * s, 15 + rnd(i + 7) * 90, B, 4, 4)); g.say("Spreading is diffusion; sideways shift is drift"); }],
"Hall effect": ["Magnetic field", g => { g.r(10, 25, "#24121a", 220, 80); range(24).forEach(i => { const x = (rnd(i) * 220 + g.t * 40) % 220; g.r(10 + x, 65 + (rnd(i + 3) - .5) * 60 * (1 - g.v / 150) + g.v * .3 * x / 220, B, 4, 4); }); g.say("Carriers collect on one side: Hall voltage"); }],
"Three processes": ["Choose process", g => { const k = Math.min(2, Math.floor(g.v / 34)), s = (g.t % 2) / 2; g.r(70, 30, D, 100, 3); g.r(70, 100, D, 100, 3); g.r(120, (k ? s > .5 : s < .5) ? 93 : 23, B, 7, 7); if (k !== 1 && s < .5) g.r(s * 240, 62, Y, 14, 3); if (k && s > .5) range(k).forEach(i => g.r(120 + (s - .5) * 240, 58 + i * 8, Y, 14, 3)); g.say(["Absorption", "Spontaneous emission", "Stimulated emission: two photons"][k]); }],
"Excitons": ["Radius", g => { ions(g); const R = 8 + g.v * .45; g.r(118, 63, Y, 6, 6); g.r(120 + Math.cos(g.t * 2) * R, 65 + Math.sin(g.t * 2) * R, B, 5, 5); g.say(g.v < 40 ? "Frenkel: tightly bound" : "Wannier-Mott: loosely bound"); }],
"Fluorescence and phosphorescence": ["Seconds after light off", g => { [[60, .03, P, "Fluorescence"], [180, 3, "#6dff9c", "Phosphorescence"]].forEach(([x, tau, c]) => { g.r(+x - 25, 40, "#24121a", 50, 50); const a = Math.exp(-g.v / 20 / +tau) * 50; g.r(+x - a / 2, 65 - a / 2, c as string, a, a); }); g.say("Left fades at once, right keeps glowing"); }],
"LEDs and solar cells": ["Band gap", g => { const eg = 1.6 + g.v / 70, nm = 1240 / eg, c = nm > 620 ? "#ff4b3a" : nm > 570 ? "#ffd23f" : nm > 495 ? "#4dff7a" : "#4b8dff"; g.r(100, 45, c, 40, 45); range(8).forEach(i => { const d = 30 + (g.t * 30 + i * 8) % 50; g.r(120 + Math.cos(i) * d, 55 - Math.abs(Math.sin(i)) * d, c, 3, 3); }); g.say(`${eg.toFixed(2)} eV gives ${nm.toFixed(0)} nm`); }],
"Laser": ["Pump power", g => { g.r(20, 30, B, 4, 70); g.r(210, 30, B, 4, 70); range(Math.floor(g.v / 3)).forEach(i => g.r(25 + (rnd(i) * 180 + g.t * 60) % 180, 55 + rnd(i + 5) * 20, Y, 9, 2)); if (g.v > 60) g.r(214, 63, "#ff4b3a", 26, 4); g.say(g.v > 60 ? "Above threshold: beam out" : "Below threshold"); }],
"Two properties": ["Cooling", g => { lines(g, g.v > 50 ? 1 : 0); g.r(100, 50, g.v > 50 ? B : "#666", 40, 30); g.say(g.v > 50 ? "Below Tc: field expelled, R = 0" : "Above Tc: field passes through"); }],
"Critical values": ["Temperature (lead)", g => { const u = g.v / 100; plot(g, x => .9 * (1 - x * x)); g.r(20 + u * 199, 107 - .9 * (1 - u * u) * 90, B, 7, 7); g.say(`T = ${(u * 7.2).toFixed(1)} K, Hc = ${(80 * (1 - u * u)).toFixed(1)} mT`); }],
"BCS theory": ["Temperature", g => { ions(g); range(8).forEach(i => { const x = (rnd(i) * 240 + g.t * 25) % 240, y = 15 + i * 13, gap = g.v < 70 ? 8 : 8 + rnd(i + 2) * 70; g.r(x, y, B, 4, 4); g.r((x + gap) % 240, y, B, 4, 4); if (g.v < 70) g.r(x + 4, y + 1, P, 4, 1); }); g.say(g.v < 70 ? "Cooper pairs move together" : "Heat has broken the pairs"); }],
"London depth": ["Penetration depth λ", g => { const l = .05 + g.v / 250; g.r(20, 15, "#243a55", 200, 97); plot(g, x => Math.exp(-x / l)); g.say("Field decays inside: 37% left at x = λ"); }],
"Type I and II": ["Applied field", g => { g.r(50, 25, B, 140, 80); if (g.v > 33) range(Math.floor((g.v - 33) / 2)).forEach(i => g.r(56 + (i % 9) * 15, 30 + Math.floor(i / 9) * 19, "#0d080b", 7, 7)); g.say(g.v <= 33 ? "Below Hc1: full exclusion" : g.v < 95 ? "Type II mixed state: vortices" : "Near Hc2: turning normal"); }],
"Applications": ["Magnet weight", g => { g.r(40, 100, B, 160, 14); const y = 25 + g.v * .5 + Math.sin(g.t * 3) * 3; g.r(85, y, "#c9a15a", 70, 16); g.say("Maglev idea: a magnet floats above"); }]
};
export default function Demo({ name }: { name: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [v, setV] = useState(25), [msg, setMsg] = useState(""), val = useRef(v);
  val.current = v;
  useEffect(() => {
    const c = ref.current!.getContext("2d")!; let id = 0, last = "";
    const loop = (ms: number) => {
      c.setTransform(4, 0, 0, 4, 0, 0); c.shadowBlur = 0;
      const sky = c.createLinearGradient(0, 0, 0, 130); sky.addColorStop(0, "#222b40"); sky.addColorStop(1, "#0e121d"); c.fillStyle = sky; c.fillRect(0, 0, 240, 130);
      DEMOS[name][1]({ v: val.current, t: ms / 1000, r: (x, y, col = Y, w = 3, h = 3) => { c.fillStyle = col; c.shadowColor = col; c.shadowBlur = w < 12 && h < 12 ? 10 : 0; c.beginPath();
        if (w < 9 && h < 9) c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); else c.roundRect(x, y, w, h, Math.min(3, w / 2, h / 2));
        c.fill(); }, say: s => { if (s !== last) setMsg(last = s); } });
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [name]);
  return <figure><canvas ref={ref} width={960} height={520} aria-label={`${name}: ${msg}`} />
    <label>{DEMOS[name][0]} <input type="range" min={0} max={100} value={v} onChange={e => setV(+e.target.value)} /></label>
    <figcaption aria-live="polite">{msg}</figcaption></figure>;
}
