import { createOpenAI } from '@ai-sdk/openai';
import { streamText } from 'ai';
import type { SummaryProvider, SummaryStream } from '../types';

export const DEFAULT_MODEL = 'gpt-5-mini';

const SYSTEM_PROMPT =
  'Summarize a person or character from the links provided. Always answer in English.';

export interface GenerateStreamOptions {
  apiKey: string;
  model: string;
  system: string;
  prompt: string;
}

export type GenerateStream = (
  options: GenerateStreamOptions,
) => SummaryStream;

export function buildPrompt(links: string[]): string {
  return `
Summarize the person or character described by the following links in 150-200 words.
Skip mentioning social media profiles.
Use only information from these sources. Do not include social media info.
Write the summary in English.

${links.join('\n')}
`;
}

const defaultGenerate: GenerateStream = ({ apiKey, model, system, prompt }) => {
  const openai = createOpenAI({ apiKey });

  return streamText({
    model: openai(model),
    system,
    prompt,
    maxOutputTokens: 800,
  });
};

export function createOpenAIProvider(
  apiKey: string,
  model: string = process.env.OPENAI_MODEL || DEFAULT_MODEL,
  generate: GenerateStream = defaultGenerate,
): SummaryProvider {
  return {
    stream({ links }) {
      return generate({
        apiKey,
        model,
        system: SYSTEM_PROMPT,
        prompt: buildPrompt(links),
      });
    },
  };
}
