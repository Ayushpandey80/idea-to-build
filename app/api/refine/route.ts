import { generateObject } from 'ai';
import { z } from 'zod';
import { defaultModel } from '@/lib/llm';
import { REFINE_SYSTEM_PROMPT } from '@/lib/prompts';

export const maxDuration = 30; // 30 seconds max

export async function POST(req: Request) {
    try {
        const { rawIdea } = await req.json();

        if (!rawIdea || typeof rawIdea !== 'string') {
            return new Response('Invalid input', { status: 400 });
        }

        const result = await generateObject({
            model: defaultModel,
            system: REFINE_SYSTEM_PROMPT,
            prompt: `Refine this idea: "${rawIdea}"`,
            schema: z.object({
                name: z.string().describe('A short, catchy name for the project'),
                problem: z.string().describe('The core problem being solved'),
                solution: z.string().describe('The solution description'),
                targetUser: z.string().describe('The primary target user'),
                coreValue: z.string().describe('The main value proposition'),
            }),
        });

        return Response.json(result.object);
    } catch (error) {
        console.error('Refine Idea Error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return new Response(JSON.stringify({ error: errorMessage, stack: error instanceof Error ? error.stack : undefined }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
}
