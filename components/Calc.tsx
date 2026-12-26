"use client";
import { useState } from "react";
import { ResponsiveContainer as R, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
const Graph = ({ data }: { data: { x: number; y: number }[] }) => <R width="100%" height={180}><LineChart data={data}><XAxis dataKey="x" type="number" domain={["dataMin", "dataMax"]} /><YAxis /><Tooltip contentStyle={{ background: "#14080d" }} /><Line dataKey="y" dot={false} stroke="var(--gold)" isAnimationActive={false} /></LineChart></R>;
const range = (a: number, b: number, f: (x: number) => number) => Array.from({ length: 61 }, (_, i) => { const x = a + (b - a) * i / 60; return { x: +x.toFixed(3), y: +f(x).toFixed(3) }; });
export default function Calc() {
  const [t, setT] = useState(5), [eg, setEg] = useState(2), [k, setK] = useState(300);
  return <>
    <h3>Lead: critical field (Tc 7.2 K, Hc0 80 mT)</h3>
    <label>T = {t} K <input type="range" min={0} max={7.2} step={.1} value={t} onChange={e => setT(+e.target.value)} /></label>
    <p>Hc = {(80 * (1 - (t / 7.2) ** 2)).toFixed(1)} mT</p><Graph data={range(0, 7.2, x => 80 * (1 - (x / 7.2) ** 2))} />
    <h3>LED wavelength against band gap</h3>
    <label>Eg = {eg} eV <input type="range" min={1.2} max={3.5} step={.1} value={eg} onChange={e => setEg(+e.target.value)} /></label>
    <p>λ ≈ {(1240 / eg).toFixed(0)} nm</p><Graph data={range(1.2, 3.5, x => 1240 / x)} />
    <h3>Fermi function (x axis: E − EF in eV)</h3>
    <label>T = {k} K <input type="range" min={50} max={1500} step={50} value={k} onChange={e => setK(+e.target.value)} /></label>
    <Graph data={range(-.3, .3, x => 1 / (1 + Math.exp(x / (8.617e-5 * k))))} />
  </>;
}
