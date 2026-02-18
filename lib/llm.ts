import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';

// Helper to get the model based on environment variable
export const getModel = () => {
    const modelProvider = process.env.LLM_PROVIDER || 'openai'; // 'openai' or 'google'
    let modelName = process.env.LLM_MODEL || 'gpt-4o';

    if (modelProvider === 'google') {
        const google = createGoogleGenerativeAI({
            apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
        });
        return google(modelName);
    }

    // Default to OpenAI
    const openai = createOpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });

    return openai(modelName);
};

export const defaultModel = getModel();
