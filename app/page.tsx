"use client";
import Field from "@/components/Field";
import Charts from "@/components/Charts";
import Chat from "@/components/Chat";
const LINKEDIN = "", GITHUB = ""; // paste your profile URLs
const chambers = [
  ["Superposition", "A quantum state can combine several possibilities. Measuring it gives one result.", "Press measure and watch the two clouds snap together."],
  ["Interference", "Amplitudes add and cancel. Particles sent one by one still build up bands.", "The stripes are places where detection is more and less likely."],
  ["Entanglement", "Two particles can share a single state, so their results are correlated.", "It cannot be used to send a message."],
  ["The atom", "Electrons occupy states with fixed energies, not planet-like paths.", "These rings are a symbol, not real trajectories."]];
const history = [["1900", "Planck introduces energy quanta"], ["1905", "Einstein proposes light quanta"], ["1926", "Schrödinger publishes his wave equation"], ["1927", "Heisenberg states the uncertainty principle"], ["1964", "Bell shows how to test entanglement"], ["1994", "Shor finds a quantum factoring algorithm"]];
export default function Page() {
  return <>
    <Field />
    <nav><img src="/logo.png" alt="Logo" width={44} height={40} /><a href="#ideas">Explore</a><a href="#history">History</a><a href="#lab">Lab</a><a href="#desk">Ask</a></nav>
    <header className="hero"><h1>Quantum<br />field</h1><p>Four glass chambers, four strange ideas. Scroll to travel down.</p></header>
    <div id="ideas">{chambers.map(([t, d, n]) => <section key={t} className="chamber">
      <h2>{t}</h2><p>{d}</p><p className="note">{n}</p><button onClick={() => dispatchEvent(new Event("measure"))}>Measure</button></section>)}</div>
    <div className="panel"><main>
      <section id="history"><h2>How we got here</h2><ol>{history.map(([y, e]) => <li key={y}><b>{y}</b>{e}</li>)}</ol></section>
      <Charts /><Chat />
    </main>
    <footer><p>3D visuals are artistic illustrations.</p><p>Project by Sahil Sakolkar {LINKEDIN && <a href={LINKEDIN}>LinkedIn</a>} {GITHUB && <a href={GITHUB}>GitHub</a>}</p></footer></div>
  </>;
}
