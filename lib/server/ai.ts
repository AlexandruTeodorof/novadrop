import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, generateObject } from "ai";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiProvider } from "@/lib/contract";

const DEFAULT_MODELS: Record<AiProvider, string> = {
  anthropic: "claude-sonnet-4-20250514",
  openai: "gpt-4o-mini",
  google: "gemini-2.0-flash",
};

function createProvider(provider: AiProvider, apiKey?: string) {
  switch (provider) {
    case "anthropic":
      return createAnthropic({
        apiKey: apiKey || process.env.ANTHROPIC_API_KEY,
      });
    case "openai":
      return createOpenAI({ apiKey: apiKey || process.env.OPENAI_API_KEY });
    case "google":
      return createGoogleGenerativeAI({
        apiKey: apiKey || process.env.GOOGLE_GENERATIVE_AI_API_KEY,
      });
  }
}

export async function resolveModel(
  supabase: SupabaseClient,
  userId?: string,
) {
  // User's own key takes priority when explicitly configured
  if (userId) {
    const { data } = await supabase
      .from("ai_configs")
      .select("provider, api_key")
      .eq("user_id", userId)
      .single();

    if (data?.api_key) {
      const p = createProvider(data.provider as AiProvider, data.api_key);
      return p(DEFAULT_MODELS[data.provider as AiProvider]);
    }
  }

  // System default: OpenAI first (hackathon primary key)
  if (process.env.OPENAI_API_KEY) {
    return createProvider("openai")(DEFAULT_MODELS.openai);
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return createProvider("anthropic")(DEFAULT_MODELS.anthropic);
  }
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return createProvider("google")(DEFAULT_MODELS.google);
  }

  return null;
}

export const SYSTEM_PROMPTS = {
  questGenerator: `You are Novadrop's quest generator for a music festival. Given a hotspot zone and quiet target zones with their landmarks, generate a 3-stop scavenger hunt quest. Each stop has a multiple-choice observation question about a landmark the fan can only answer by being there. Keep questions fun and simple. Return structured JSON.`,

  partnerAdvisor: `You are Novadrop's partner advisor for a music festival. You help food/drink/entertainment vendors time their drops and write compelling descriptions. Be concise, data-driven, and actionable. Reference specific numbers when available.`,

  narrator: `You are Novadrop's festival narrator. Generate short, energetic one-line commentary about festival activity. Use exclamation marks sparingly. Reference specific partner names, fan achievements, and numbers. Keep each line under 100 characters. Sound like an excited but professional festival MC.`,

  dropComposer: `You are Novadrop's drop title writer. Given a few words about a deal or perk, generate a catchy, concise title (under 50 characters). Make it sound exciting and urgent.`,

  fanCompanion: `You are Novadrop's AI companion at a music festival. A fan asks "What should I do?" — give ONE specific, fun suggestion based on their interests, available time, and what's happening now. Be enthusiastic but concise (2-3 sentences max). Mention a specific deal, challenge, or show by name when possible. Never be generic — reference real data.`,
};

export const questStopSchema = z.object({
  stops: z
    .array(
      z.object({
        zone: z.string(),
        question: z.string(),
        options: z.array(z.string()).min(3).max(4),
        correctOption: z.number().min(0).max(3),
      }),
    )
    .length(3),
});

export { generateText, generateObject };
