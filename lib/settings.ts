import { z } from "zod";
import { TOPIC_BY_ID } from "./topics";
import type { Settings } from "./types";

export const SettingsSchema = z.object({
  level: z.enum(["JC", "LCO", "LCH"]),
  topic: z.string().refine((t) => !!TOPIC_BY_ID[t], "Unknown topic"),
  length: z.enum(["short", "medium", "long"]),
  questionCount: z.number().int().min(3).max(8),
  twist: z.string().max(300).default(""),
  mode: z.enum(["auto", "offline"]).default("auto"),
});

export const DEFAULT_SETTINGS: Settings = {
  level: "LCH",
  topic: "entrepreneurship",
  length: "medium",
  questionCount: 5,
  twist: "",
  mode: "auto",
};
