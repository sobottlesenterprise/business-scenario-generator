import { DEFAULT_MODEL } from "@/lib/ai/generate";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({
    ai: Boolean(process.env.ANTHROPIC_API_KEY),
    model: process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL,
    accessCodeRequired: Boolean(process.env.ACCESS_CODE),
  });
}
