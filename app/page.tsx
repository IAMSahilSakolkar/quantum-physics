"use client";
import { useEffect, useState } from "react";
import Scene from "@/components/Scene";
import Calc from "@/components/Calc";
import Demo from "@/components/Demo";
import Chat from "@/components/Chat";
import { UNITS } from "@/lib/notes";
const LINKEDIN = "", GITHUB = ""; // paste your profile URLs
const SOURCES = [["Electronic materials", "Prof. (Dr.) Meena Laad and Dr. Kuldeep Mishra. Slides 6–14, 23–25, 28–33, 40–42, 45."], ["Semiconductors", "Dr. Kuldeep Mishra. Slides 6–14, 34–40, 50, 54–63."], ["Light-semiconductor interaction", "Dr. Rupali Nagar. Slides 5, 17, 20–22, 30, 35–38."], ["Superconductivity", "Course slides. Slides 7–8, 16, 19–21, 27, 33, 36–39, 42–45."]];
const MENU: [string, string, string][] = [...Object.entries(UNITS).map(([n, u]) => [n, "", String(Number(u.key) - 1)] as [string, string, string]), ["Calculators", "live graphs", "C"], ["Ask the tutor", "Gemini", "A"], ["Sources", "where it comes from", "S"]];
export default function Page() {
  const [open, setOpen] = useState(""), [topic, setTopic] = useState(0), [wave, setWave] = useState(false);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen("");
      if ((e.target as HTMLElement).closest("input,textarea") || e.ctrlKey || e.metaKey) return;
      const m = MENU.find(x => x[2] === e.key.toUpperCase()); if (m) { setOpen(m[0]); setTopic(0); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []);
  const show = (n: string) => { setOpen(n); setTopic(0); };
  const NOTE = ["Si has an indirect gap", "n p = ni²", "λ(nm) ≈ 1240 / Eg(eV)", "Tc of lead: 7.2 K"];
  return <>
    <Scene wave={wave} />
    <div className="logo">QUANTUM</div>
    <section className="stage"><p className="manifesto"><b>////// Field guide</b><br />Four ideas frozen in ice. Scroll to find them, click to explore.</p><p className="credit">// Project by Sahil Sakolkar {LINKEDIN && <a href={LINKEDIN}>LinkedIn</a>} {GITHUB && <a href={GITHUB}>GitHub</a>}</p></section>
    {Object.keys(UNITS).map((n, i) => <section key={n} className="stage">
      <div className="call tl">TOPIC_0{i + 1}<br />{n}</div>
      <div className="call br">{NOTE[i]}<br /><button onClick={() => show(n)}>Click to explore</button></div>
    </section>)}
    <section className="stage"><div className="links">{["Calculators", "Ask the tutor", "Sources"].map(n => <button className="corner" key={n} onClick={() => show(n)}>{n}</button>)}</div></section>
    <div className="mode">{["Particle", "Wave"].map((n, i) => <button key={n} className="corner" aria-pressed={wave === !!i} onClick={() => setWave(!!i)}>{n}</button>)}</div>
    {open && <button className="close corner" onClick={() => setOpen("")}>Close</button>}
    {open && open !== "Ask the tutor" && <div className="sheet" role="dialog" aria-label={open}><div>
      <p className="dim">////// {open}</p>
      {UNITS[open] && (([t, d]) => <>
        {UNITS[open].topics.map(([n], i) => <button key={n} aria-pressed={i === topic} onClick={() => setTopic(i)}>[{n}]</button>)}
        <h3>{t}</h3><p>{d}</p><Demo key={t} name={t} />
      </>)(UNITS[open].topics[topic])}
      {open === "Calculators" && <Calc />}
      {open === "Sources" && <>{SOURCES.map(([t, d]) => <p key={t}><b>{t}</b><br />{d}</p>)}<p>Based on course slides. 3D visuals are illustrations.</p></>}
    </div></div>}
    <div className="sheet" hidden={open !== "Ask the tutor"}><div><Chat /></div></div>
  </>;
}
