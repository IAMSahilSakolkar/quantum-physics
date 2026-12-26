"use client";
import { useEffect, useState } from "react";
import Scene from "@/components/Scene";
import Calc from "@/components/Calc";
import Demo from "@/components/Demo";
import Chat from "@/components/Chat";
import { UNITS } from "@/lib/notes";
const THEMES = [["Crimson", "#7c2638", "#ffcf7a"], ["Amber", "#8a4a10", "#ffb347"], ["Violet", "#4b2a78", "#c9a6ff"]];
const LINKEDIN = "", GITHUB = ""; // paste your profile URLs
const SOURCES = [["Electronic materials", "Prof. (Dr.) Meena Laad and Dr. Kuldeep Mishra. Slides 6–14, 23–25, 28–33, 40–42, 45."], ["Semiconductors", "Dr. Kuldeep Mishra. Slides 6–14, 34–40, 50, 54–63."], ["Light-semiconductor interaction", "Dr. Rupali Nagar. Slides 5, 17, 20–22, 30, 35–38."], ["Superconductivity", "Course slides. Slides 7–8, 16, 19–21, 27, 33, 36–39, 42–45."]];
const MENU: [string, string, string][] = [...Object.entries(UNITS).map(([n, u]) => [n, "", String(Number(u.key) - 1)] as [string, string, string]), ["Calculators", "live graphs", "C"], ["Ask the tutor", "Gemini", "A"], ["Sources", "where it comes from", "S"]];
export default function Page() {
  const [open, setOpen] = useState(""), [topic, setTopic] = useState(0), [wave, setWave] = useState(false), [th, setTh] = useState(0);
  const [, main, gold] = THEMES[th];
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") return setOpen("");
      if ((e.target as HTMLElement).closest("input,textarea") || e.ctrlKey || e.metaKey) return;
      const m = MENU.find(x => x[2] === e.key.toUpperCase()); if (m) { setOpen(m[0]); setTopic(0); }
    };
    addEventListener("keydown", key); return () => removeEventListener("keydown", key);
  }, []);
  return <div style={{ "--main": main, "--gold": gold } as React.CSSProperties}>
    <Scene wave={wave} color={gold} />
    <div className="mode">{["Particle", "Wave"].map((n, i) => <button key={n} className="px" aria-pressed={wave === !!i} onClick={() => setWave(!!i)}><small>{wave === !!i ? "Playing as" : "Switch to"}</small>{n}</button>)}</div>
    <h1>Quantum</h1>
    <div className="themes px">Theme: {THEMES[th][0]}<div>{THEMES.map((t, i) => <button key={t[0]} aria-label={t[0]} style={{ background: t[1] }} onClick={() => setTh(i)} />)}</div></div>
    <p className="source">Based on Fundamentals of Quantum Physics course slides. <button onClick={() => setOpen("Sources")}>Sources ↗</button></p>
    <nav className="menu px"><h2>Main menu</h2>
      <p><img src="/logo.png" alt="" width={56} height={52} />Sahil Sakolkar<br /><small>BTech AIML</small></p>
      {MENU.map(([n, h, k]) => <button key={n} onClick={() => { setOpen(n); setTopic(0); }}><b>{n}</b><small>{h}</small><kbd>{k}</kbd></button>)}
      <footer>Project by Sahil Sakolkar {LINKEDIN && <a href={LINKEDIN}>LinkedIn</a>} {GITHUB && <a href={GITHUB}>GitHub</a>}</footer>
    </nav>
    {open && open !== "Ask the tutor" && <div className="win px" role="dialog" aria-label={open}><h2>{open}<button onClick={() => setOpen("")}>Close (Esc)</button></h2>
      <div>{UNITS[open] && (([t, d]) => <>
          {UNITS[open].topics.map(([n], i) => <button key={n} aria-pressed={i === topic} onClick={() => setTopic(i)}>{n}</button>)}
          <h3>{t}</h3><p>{d}</p><Demo key={t} name={t} />
        </>)(UNITS[open].topics[topic])}
        {open === "Calculators" && <Calc />}
        {open === "Sources" && <>{SOURCES.map(([t, d]) => <p key={t}><b>{t}</b><br />{d}</p>)}<p>Summarised from course material. 3D visuals are illustrations.</p></>}</div></div>}
    <div className="win px" hidden={open !== "Ask the tutor"}><button onClick={() => setOpen("")}>Close (Esc)</button><Chat /></div>
  </div>;
}
