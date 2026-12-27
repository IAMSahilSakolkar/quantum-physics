"use client";
import { useEffect, useState } from "react";
import Scene from "@/components/Scene";
import Calc from "@/components/Calc";
import Demo from "@/components/Demo";
import Chat from "@/components/Chat";
import { UNITS } from "@/lib/notes";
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
  return <>
    <Scene wave={wave} />
    <header><a className="logo" href="#intro">QUANTUM</a><nav><a href="#intro">Intro</a><a href="#features">Features</a><a href="#contact">Contact</a></nav></header>
    <section id="intro" className="stage"><p className="kicker">Made of waves. Measured as particles.</p><h1>QUANTUM</h1>
      <p className="lead">Electrons, crystals, light and superconductors, explained with examples you can play with.</p>
      <div className="card"><b>Project by<br />Sahil Sakolkar,<br />BTech AIML.</b><span>Scroll to continue ↓</span></div></section>
    <section className="stage"><h2 className="left">ISN’T JUST<br />A THEORY.</h2><p className="right">Quantum ideas run the chips, lasers and magnets around you.</p></section>
    {Object.keys(UNITS).map((n, i) => <section key={n} id={i ? undefined : "features"} className="stage">
      <div className="left"><h3>{["Electrons inside solids", "Built to switch", "Matter meets light", "Zero resistance"][i]}</h3><p>{UNITS[n].topics.map(t => t[0]).slice(0, 3).join(", ")} and more.</p><button className="pill" onClick={() => show(n)}>Explore</button></div>
      <h2 className="low">{n}</h2><div className="frame" /></section>)}
    <section id="contact" className="stage end"><h2>Now you have seen it.<br />Go and try it yourself.</h2>
      <div className="links">{["Calculators", "Ask the tutor", "Sources"].map(n => <button className="pill" key={n} onClick={() => show(n)}>{n}</button>)}
        <button className="pill" onClick={() => navigator.clipboard.writeText(location.href)}>Copy URL</button></div>
      <footer><strong>Project By Sahil Sakolkar</strong><br />First Year AIML Student and Web developer<br />
        About Me: <a href="https://simpplysahil.vercel.app/" target="_blank" rel="noreferrer">simpplysahil.vercel.app</a><br />
        Email: <a href="mailto:sahilsakolkar000@gmail.com">sahilsakolkar000@gmail.com</a><br />
        Instagram: <a href="https://www.instagram.com/_simpplysahil/" target="_blank" rel="noreferrer">@_simpplysahil</a><br />
        LinkedIn: <a href="https://www.linkedin.com/in/sahil-sakolkar-20am1508" target="_blank" rel="noreferrer">sahil-sakolkar-20am1508</a><br />
        GitHub: <a href="https://github.com/IAMSahilSakolkar" target="_blank" rel="noreferrer">IAMSahilSakolkar</a></footer></section>
    <div className="mode">{["Particle", "Wave"].map((n, i) => <button key={n} className="pill" aria-pressed={wave === !!i} onClick={() => setWave(!!i)}>{n}</button>)}</div>
    {open && <button className="close pill" onClick={() => setOpen("")}>Close</button>}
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
