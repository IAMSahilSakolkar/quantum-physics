import { ask, Msg } from "@/lib/gemini";
const fail = (error: string, status: number) => Response.json({ error }, { status });
export async function POST(req: Request) {
  if (!process.env.GEMINI_API_KEY) return fail("Add GEMINI_API_KEY to activate the help desk.", 503);
  const body = await req.json().catch(() => null);
  const h: Msg[] = Array.isArray(body?.history) ? body.history.slice(-20) : [];
  if (!h.length || h.some(m => !["user","model"].includes(m?.role) || typeof m.text !== "string" || m.text.length > 8000))
    return fail("Invalid or too long message.", 400);
  try { return Response.json({ text: await ask(h) }); }
  catch (e: any) {
    console.error(e?.message);
    return e?.status === 429 ? fail("Rate limit reached. Try again in a minute.", 429) : fail("Gemini could not answer. Please retry.", 502);
  }
}
