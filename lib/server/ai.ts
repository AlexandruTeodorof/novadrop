import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, generateObject } from "ai";
import { z } from "zod";

type Provider = "anthropic" | "openai" | "google";

const DEFAULT_MODELS: Record<Provider, string> = {
  anthropic: "claude-haiku-3-5-20241022",
  openai: "gpt-4o-mini",
  google: "gemini-2.0-flash",
};

function createProvider(provider: Provider) {
  switch (provider) {
    case "anthropic":
      return createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    case "openai":
      return createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
    case "google":
      return createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY });
  }
}

export function resolveModel() {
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

  partnerPulse: `You are Novadrop's partner advisor for a music festival. Given a vendor's recent drop performance and current crowd density, give one specific, actionable recommendation — what to do next and when. Reference their actual numbers (claims, caps, timing). Be concise: 2-3 sentences max. Sound confident and data-driven, like a festival operations coach.`,

  experienceRecap: `You are Novadrop's festival storyteller. A fan asks for their festival story — write a fun, personal 2-3 sentence recap of their experience so far. Reference specific numbers (challenges done, deals claimed, points, tier). If they have food preferences, mention their taste. Be warm and celebratory, like a festival MC recapping someone's day. If they haven't done anything yet, encourage them to get started with something specific.`,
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
