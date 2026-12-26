import Field from "@/components/Field";
import Charts from "@/components/Charts";
import Chat from "@/components/Chat";
const LINKEDIN = "", GITHUB = ""; // paste your profile URLs
const ideas = [["Superposition", "A state can be a combination of possibilities until it is measured."], ["Interference", "Probability amplitudes add or cancel, which creates bright and dark bands."], ["Entanglement", "Particles can share one state. This cannot send messages."]];
export default function Page() {
  return <>
    <Field />
    <nav><img src="/logo.png" alt="Logo" width={44} height={40} /><a href="#ideas">Ideas</a><a href="#lab">Lab</a><a href="#desk">Ask</a></nav>
    <main>
      <section className="hero"><h1>Nothing is certain until you look.</h1><p>Explore quantum physics. Scroll to reshape the field.</p></section>
      <section id="ideas">{ideas.map(([t, d]) => <details key={t} open><summary>{t}</summary><p>{d}</p></details>)}</section>
      <Charts /><Chat />
    </main>
    <footer><p>Visuals are artistic approximations.</p><p>Project by Sahil Sakolkar {LINKEDIN && <a href={LINKEDIN}>LinkedIn</a>} {GITHUB && <a href={GITHUB}>GitHub</a>}</p></footer>
  </>;
}
