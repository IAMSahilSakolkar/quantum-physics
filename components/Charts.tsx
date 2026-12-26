"use client";
import { useState } from "react";
import { ResponsiveContainer as R, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
const C = ["#ff8a1f", "#9b6bd6"];
const tip = { background: "#1c121b", border: "1px solid #643750" };
export default function Charts() {
  const [n, setN] = useState(1), [deg, setDeg] = useState(90), [shots, setShots] = useState<number | null>(null);
  const p0 = Math.cos(deg * Math.PI / 360) ** 2;
  const box = Array.from({ length: 101 }, (_, i) => ({ x: i / 100, p: +(2 * Math.sin(n * Math.PI * i / 100) ** 2).toFixed(3) }));
  const tunnel = [.1, .2, .3, .4, .5].map(L => ({ L: L + " nm", T: +(100 * Math.exp(-2 * 5.12 * L)).toFixed(2) }));
  const odds = [{ n: "|0⟩", v: +(p0 * 100).toFixed(1) }, { n: "|1⟩", v: +(100 - p0 * 100).toFixed(1) }];
  return <section id="lab">
    <h2>Quantum lab</h2>
    <p>Curves come from textbook formulas. The qubit shots are a simulation.</p>
    <h3>Particle in a box: probability density</h3>
    <label>Energy level n = {n} <input type="range" min={1} max={5} value={n} onChange={e => setN(+e.target.value)} /></label>
    <R width="100%" height={240}><LineChart data={box}><XAxis dataKey="x" type="number" /><YAxis domain={[0, 2]} /><Tooltip contentStyle={tip} /><Line dataKey="p" stroke={C[0]} dot={false} /></LineChart></R>
    <h3>Tunnelling chance by barrier width</h3>
    <p>Approximation T ≈ e^(−2κL) for an electron 1 eV below the barrier.</p>
    <R width="100%" height={240}><BarChart data={tunnel}><XAxis dataKey="L" /><YAxis unit="%" /><Tooltip contentStyle={tip} cursor={false} /><Bar dataKey="T" fill={C[1]} /></BarChart></R>
    <h3>Measure a qubit</h3>
    <label>θ = {deg}° <input type="range" min={0} max={180} value={deg} onChange={e => { setDeg(+e.target.value); setShots(null); }} /></label>
    <R width="100%" height={220}><PieChart><Pie data={odds} dataKey="v" nameKey="n" innerRadius={60} outerRadius={90} label={d => `${d.name} ${d.value}%`}>{C.map(c => <Cell key={c} fill={c} />)}</Pie><Tooltip contentStyle={tip} itemStyle={{ color: "#f3e9ec" }} /></PieChart></R>
    <button onClick={() => { setShots(Array.from({ length: 100 }).filter(() => Math.random() < p0).length); dispatchEvent(new Event("measure")); }}>Run 100 measurements</button>
    {shots !== null && <p aria-live="polite">|0⟩ came up {shots} times, |1⟩ {100 - shots} times.</p>}
  </section>;
}
