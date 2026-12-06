import type { SummaryProvider } from '../types';

interface OpenAIResponse {
  choices?: { message?: { content?: string } }[];
}

export const DEFAULT_MODEL = 'gpt-3.5-turbo';

function buildPrompt(links: string[]): string {
  return `
Summarize the person or character described by the following links in 150-200 words.
Skip mentioning social media profiles.
Use only information from these sources. Do not include social media info.

${links.join('\n')}
`;
}

export function createOpenAIProvider(
  apiKey: string,
  model: string = DEFAULT_MODEL,
): SummaryProvider {
  return {
    async summarize({ links }): Promise<string> {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content: 'Summarize a person or character from the links provided.',
            },
            { role: 'user', content: buildPrompt(links) },
          ],
          temperature: 0.7,
        }),
      });

      const data = (await res.json()) as OpenAIResponse;

      return data.choices?.[0]?.message?.content || 'No summary available.';
    },
  };
}
