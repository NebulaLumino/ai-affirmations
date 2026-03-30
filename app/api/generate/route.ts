import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(req: NextRequest) {
  try {
    const { negativePatterns, situations } = await req.json();

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: 'https://api.deepseek.com/v1',
    });

    const systemPrompt =
      'You are an expert cognitive behavioral therapist and self-compassion coach. Generate tailored positive affirmations and cognitive reframes based on the user\'s negative self-talk patterns and triggering situations. Include: (1) identification and gentle reframing of each negative thought, (2) evidence-based affirmations that counter specific patterns, (3) situation-specific reframes for their triggering contexts, (4) compassionate alternative narratives, (5) affirmations organized by pattern type, and (6) daily affirmation selection guide. Be warm, validating, and specific.';

    const userPrompt = [
      negativePatterns ? `Negative self-talk patterns: "${negativePatterns}"` : '',
      situations ? `Triggering situations: "${situations}"` : '',
    ].filter(Boolean).join('\n');

    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 900,
    });

    const output = completion.choices[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error('Generation error:', err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
