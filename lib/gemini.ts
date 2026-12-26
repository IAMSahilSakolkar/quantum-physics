import { GoogleGenAI } from "@google/genai";
export type Msg = { role: "user" | "model"; text: string };
export async function ask(history: Msg[]) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
  const res = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    contents: history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
    config: { systemInstruction: "You are a concise quantum physics tutor for beginners. Be accurate and say when something is a simplification." }
  });
  return res.text ?? "";
}
