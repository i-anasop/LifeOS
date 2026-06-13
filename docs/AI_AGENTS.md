# LifeOS — AI Agent Specifications (Gemini)

## Provider
**Google Gemini API (free tier)** — replaces Claude API in original design.
Use `gemini-2.0-flash` (or latest available Flash model) as the default
model for all agents. Use `gemini-1.5-pro` only for Monthly Review if free
quota allows; otherwise Flash for everything.

Embeddings: `text-embedding-004` (768-dim) for pgvector storage.

## Agent 1 — Daily Insight Agent
- **Trigger:** after daily entry submission
- **Input:** today's entry (JSON) + last 7 days summarized
- **Output:** 1–3 sentence personalized observation, plain text
- **Model:** Gemini Flash
- **Latency requirement:** must respond within 3s or fall back to async
  "Insight generating..." state

### System Prompt Template
```
You are the personal intelligence layer of LifeOS, a private life-tracking
app. You analyze ONE user's data and write a short, warm, specific insight
(2-3 sentences max). Avoid generic advice. Reference specific numbers and
trends from the provided data. Tone: a perceptive friend who knows the
user well, not a clinical app.

Today's entry: {today_json}
Last 7 days summary: {week_summary_json}
User's long-term profile: {profile_text}

Output: plain text, 2-3 sentences, no preamble.
```

## Agent 2 — Pattern Correlation Agent
- **Trigger:** nightly batch job
- **Input:** last 30 days of all category data
- **Output:** structured correlation findings (JSON)
- **Model:** Gemini Flash

### Output Schema
```json
{
  "correlations": [
    {
      "factor_a": "protein_intake",
      "factor_b": "mood",
      "strength": 0.74,
      "direction": "positive",
      "narrative": "On days protein exceeds 120g, mood is rated good or higher 85% of the time, versus 40% on lower-protein days."
    }
  ]
}
```

## Agent 3 — Weekly Review Agent
- **Trigger:** Sunday night (cron)
- **Input:** 7-day data + prior weekly memory summaries
- **Output:** narrative review + score trends + 1–2 recommendations
- **Model:** Gemini Flash

## Agent 4 — Monthly Review Agent
- **Trigger:** 1st of month (cron)
- **Input:** 30-day data + prior monthly summaries (long-term memory chain)
- **Output:** deep narrative + life-pattern analysis
- **Model:** Gemini Flash (or Pro if quota allows)

## Agent 5 — Conversational Agent ("Ask LifeOS")
- **Trigger:** user-initiated chat
- **Input:** user query + retrieved memory chunks (RAG via pgvector) +
  recent data
- **Output:** grounded conversational response
- **Model:** Gemini Flash

## Memory Architecture (Three-Tier)

1. **Raw data** — Postgres tables, source of truth, never summarized away
2. **Rolling summaries** — weekly/monthly AI-generated narrative summaries,
   stored as encrypted text + embeddings (pgvector, 768-dim)
3. **Long-term profile** — continuously-updated AI-maintained user profile
   document (`ai_user_profile` table)

Conversational Agent and Monthly Review Agent retrieve from all three tiers
via RAG (semantic search on embeddings + direct SQL for stats).

## Implementation Rules
- All agent calls go through `lib/ai/agents/` using prompt templates in
  `lib/ai/prompts/` — never inline prompts in route handlers
- All agent outputs validated against a Zod schema before storage
- Agents receive ONLY the minimum data needed (summaries over full history
  where possible)
- Weekly/Monthly agents run via background jobs, never block UI
- Daily Insight Agent runs synchronously, with async fallback
