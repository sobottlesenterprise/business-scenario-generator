import { describeApiError, generateWithAI } from "@/lib/ai/generate";
import { SettingsSchema } from "@/lib/settings";

export const dynamic = "force-dynamic";
export const maxDuration = 120; // seconds – AI generation can take 20–60s

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ error: "No API key is set on the server, so the offline bank will be used." }, { status: 503 });
  }
  const code = process.env.ACCESS_CODE;
  if (code && req.headers.get("x-access-code") !== code) {
    return Response.json({ error: "Wrong or missing access code." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = SettingsSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Invalid settings." }, { status: 400 });

  try {
    const scenario = await generateWithAI(parsed.data);
    return Response.json({ scenario });
  } catch (err) {
    const { message, status } = describeApiError(err);
    console.error("[generate]", message, err);
    return Response.json({ error: message }, { status });
  }
}
