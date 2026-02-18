import { streamObject } from 'ai';
import { z } from 'zod';
import { defaultModel } from '@/lib/llm';
import { PLAN_SYSTEM_PROMPT } from '@/lib/prompts';

export const maxDuration = 60; // 60 seconds max due to complexity

const daySchema = z.object({
    day: z.number(),
    title: z.string(),
    tasks: z.array(z.string()).describe('Specific technical tasks (3-4 items)'),
});

const weekSchema = z.object({
    week: z.number(),
    goal: z.string(),
    days: z.array(daySchema),
});

const phaseSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    colorClass: z.string().describe('Tailwind border color class, e.g. border-primary'),
    weeks: z.array(weekSchema),
});

export async function POST(req: Request) {
    console.log('--- Plan Generation Request Started ---');
    try {
        const { refinedIdea, constraints } = await req.json();
        console.log('Input Data:', {
            idea: refinedIdea?.name,
            duration: constraints?.duration,
            stack: constraints?.techStack
        });

        const constraintContext = `
      Duration: ${constraints.duration}
      Hours/Day: ${constraints.hoursPerDay}
      Experience: ${constraints.experience}
      Tech Stack: ${constraints.techStack || 'Next.js + Supabase (default)'}
    `;

        const projectContext = `
      Project: ${refinedIdea.name}
      Problem: ${refinedIdea.problem}
      Solution: ${refinedIdea.solution}
      Target User: ${refinedIdea.targetUser}
    `;

        console.log('Calling streamObject with Gemini...');

        const result = await streamObject({
            model: defaultModel,
            system: PLAN_SYSTEM_PROMPT,
            prompt: `Create a detailed build plan.\n\n${projectContext}\n\nConstraints:\n${constraintContext}`,
            schema: z.object({
                phases: z.array(phaseSchema),
            }),
            onFinish: ({ usage }) => {
                console.log('Plan Generation Complete. Token usage:', usage);
            },
        });

        console.log('Stream created successfully, returning response.');
        return result.toTextStreamResponse();
    } catch (error) {
        console.error('SERVER SIDE ERROR in /api/plan:', error);
        return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
