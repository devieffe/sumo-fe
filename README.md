# sumo-fe

<p align="center">
  <img src="https://raw.githubusercontent.com/devieffe/sumo-fe/refs/heads/main/sumoist-emoji.png" alt="Sumo!" width="240" />
</p>

## Person subject summary React/Next.js component  

An AI-powered web application built with **Next.js 15**, **OpenAI**, and **SerpAPI** that generates concise 200-word biographies of real people based on live search results — with built-in IP-based rate limiting.

## Features


- **LATEST UPDATE**: Main subject picture added.
- **LATEST UPDATE**: Any subject search logics implemented.
- **Live web search**: Uses SerpAPI to gather top links for the query.
- **Smart summarization**: Uses OpenAI’s GPT model to analyze and summarize the most relevant subject.
- **Name disambiguation**: If the name refers to multiple individuals, the app selects one based on most common parameters.
- **Rate limiting**: Restricts usage to a few requests per session.
- **Next.js 15 App router** with API routes and `app/` directory.
- Fully type-safe and ESLint-compliant (`@typescript-eslint/no-explicit-any` safe).


      

## Tech stack

| Technology    | Purpose                               |
|---------------|----------------------------------------|
| **Next.js 15**| Full-stack React framework             |
| **OpenAI API**| Generates summaries from scraped links |
| **SerpAPI**   | Fetches top web results for a query    |
| **TypeScript**| Type safety across app and backend     |
| **TailwindCSS**| Styling for UI                        |


      

## Development

### Requirements

- Node.js 22+
- npm 10+

### Setup

```bash
npm ci
cp .env.example .env.local
# fill in SERPAPI_API_KEY and OPENAI_API_KEY
npm run dev
```

### Scripts

| Script              | Purpose                        |
| ------------------- | ------------------------------ |
| `npm run dev`       | Start the dev server (Turbopack) |
| `npm run build`     | Production build               |
| `npm run lint`      | ESLint                         |
| `npm run typecheck` | TypeScript, no emit            |

## Live demo

[sumo-name.vercel.app](https://sumo-name.vercel.app)


      

## Why sumo

Traditional sumo is often complex and time-consuming. 'Sumo' component aims to simplify the search for names. It transforms that search into a straightforward, logical experience avoiding the common missteps and confusion that modern web search engines frequently introduce. Existential user troubles even.

