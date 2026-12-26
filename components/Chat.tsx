"use client";
import { useState } from "react";
import Markdown from "react-markdown";
import type { Msg } from "@/lib/gemini";
export default function Chat() {
  const [log, setLog] = useState<Msg[]>([]), [text, setText] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function send(history: Msg[]) {
    setLog(history); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ history }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setLog([...history, { role: "model", text: d.text }]);
    } catch (e: any) { setErr(e.message); }
    setBusy(false);
  }
  const submit = () => { if (!text.trim() || busy) return; send([...log, { role: "user", text }]); setText(""); };
  const last = log.map(m => m.role).lastIndexOf("user");
  return <section id="desk">
    <h2>Ask about quantum physics</h2>
    <p>Answers come from Google Gemini and can be wrong.</p>
    <div className="log" aria-live="polite">
      {!log.length && <p>Try: why does observing change the result?</p>}
      {log.map((m, i) => <div key={i} className={m.role}><Markdown>{m.text}</Markdown>
        {m.role === "model" && <button onClick={() => navigator.clipboard.writeText(m.text)}>Copy</button>}</div>)}
      {busy && <div className="model dots">Thinking</div>}
    </div>
    {err && <p role="alert">{err}</p>}
    <textarea aria-label="Your question" rows={3} maxLength={4000} value={text} onChange={e => setText(e.target.value)}
      placeholder="Your question (Shift+Enter for a new line)"
      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(); } }} />
    <button onClick={submit} disabled={busy}>Send</button>{" "}
    <button disabled={busy || last < 0} onClick={() => send(log.slice(0, last + 1))}>Regenerate</button>{" "}
    <button disabled={busy} onClick={() => { setLog([]); setErr(""); }}>New chat (clears history)</button>
  </section>;
}
