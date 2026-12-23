import { GoogleGenAI } from '@google/genai';

let runtimeApiKey: string | null = null;

export function getApiKey(): string {
  if (runtimeApiKey) return runtimeApiKey;
  const envKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (envKey && typeof envKey === 'string') {
    const trimmed = envKey.trim();
    if (trimmed && trimmed !== 'your_key_here' && trimmed !== 'undefined') {
      return trimmed;
    }
  }
  if (typeof window !== 'undefined') {
    const sessionKey = sessionStorage.getItem('clarifyx_ai_key');
    if (sessionKey) return sessionKey.trim();
  }
  return '';
}

export function setRuntimeApiKey(key: string) {
  runtimeApiKey = key.trim();
  if (typeof window !== 'undefined') {
    if (key.trim()) {
      sessionStorage.setItem('clarifyx_ai_key', key.trim());
    } else {
      sessionStorage.removeItem('clarifyx_ai_key');
    }
  }
}

export function isGeminiConfigured(): boolean {
  const key = getApiKey();
  return Boolean(key && key.length > 5 && key !== 'your_key_here');
}

export const isAiConfigured = isGeminiConfigured;

const PRIMARY_MODEL = 'gemini-3.1-pro-preview';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const MODELS_IN_PRIORITY = [PRIMARY_MODEL, FALLBACK_MODEL];
const MAX_INPUT_CHARS = 100000;
const DEFAULT_TIMEOUT_MS = 60000; // 60-second timeout fallback for long documents

export const DEFAULT_STUDY_SYSTEM_INSTRUCTION = `You are Clarifyx, an expert AI study assistant and academic tutor.
Your mission is to provide exceptionally clear, accurate, high-yield educational breakdowns, structured summaries, and learning roadmaps.
Format your responses using clean Markdown with bold keywords, organized headers, and structured bullet points.`;

function getGenAIClient(): GoogleGenAI {
  const key = getApiKey();
  if (!key) {
    throw new Error('API key is not configured. Please set VITE_GEMINI_API_KEY in your .env file.');
  }
  return new GoogleGenAI({ apiKey: key });
}

export function truncateInput(text: string, maxChars = MAX_INPUT_CHARS): string {
  if (!text) return '';
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars) + '\n\n[...content truncated for fast processing...]';
}

export interface ContentPart {
  text?: string;
  inlineData?: {
    data: string;
    mimeType: string;
  };
}

export interface GenerateOptions {
  systemInstruction?: string;
  model?: string;
  maxOutputTokens?: number;
  temperature?: number;
  timeoutMs?: number;
  abortSignal?: AbortSignal;
}

/**
 * Execute a promise with a timeout fallback
 */
async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
  abortController?: AbortController
): Promise<T> {
  let timer: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      if (abortController) {
        abortController.abort();
      }
      reject(new Error(`Request timed out after ${Math.round(timeoutMs / 1000)} seconds. Please try again with shorter text.`));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Generate text content using high-speed AI engine with gemini-3.7-flash & gemini-1.5-flash fallback
 */
export async function generateContent(
  prompt: string,
  options?: GenerateOptions
): Promise<string> {
  const ai = getGenAIClient();
  const timeoutMs = options?.timeoutMs || DEFAULT_TIMEOUT_MS;
  const abortController = new AbortController();
  const modelsToTry = options?.model ? [options.model, ...MODELS_IN_PRIORITY] : MODELS_IN_PRIORITY;

  const generatePromise = (async () => {
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: truncateInput(prompt),
          config: {
            systemInstruction: options?.systemInstruction || DEFAULT_STUDY_SYSTEM_INSTRUCTION,
            maxOutputTokens: options?.maxOutputTokens || 2048,
            temperature: options?.temperature ?? 0.2,
          },
        });

        const text = response.text;
        if (text && text.trim()) return text;
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} encountered an issue, trying fallback:`, err?.message || err);

        // If error is authentication/quota permission, don't loop models
        if (err?.message?.includes('API key') || err?.status === 401 || err?.status === 403) {
          throw new Error('Invalid API key or unauthorized request. Please check your API key.');
        }
      }
    }

    throw lastError || new Error('Failed to generate response. Please try again.');
  })();

  return withTimeout(generatePromise, timeoutMs, abortController);
}

/**
 * Generate content with multimodal inputs (Documents + Text Prompt) with gemini-3.7-flash & gemini-1.5-flash fallback
 */
export async function generateMultimodalContent(
  parts: ContentPart[],
  options?: GenerateOptions
): Promise<string> {
  const ai = getGenAIClient();
  const timeoutMs = options?.timeoutMs || DEFAULT_TIMEOUT_MS;
  const abortController = new AbortController();
  const modelsToTry = options?.model ? [options.model, ...MODELS_IN_PRIORITY] : MODELS_IN_PRIORITY;

  const formattedContents = parts.map((part) => {
    if (part.inlineData) {
      return {
        inlineData: {
          mimeType: part.inlineData.mimeType,
          data: part.inlineData.data,
        },
      };
    }
    return {
      text: part.text ? truncateInput(part.text) : '',
    };
  });

  const generatePromise = (async () => {
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: formattedContents as any,
          config: {
            systemInstruction: options?.systemInstruction || DEFAULT_STUDY_SYSTEM_INSTRUCTION,
            maxOutputTokens: options?.maxOutputTokens || 2048,
            temperature: options?.temperature ?? 0.2,
          },
        });

        const text = response.text;
        if (text && text.trim()) return text;
      } catch (err: any) {
        lastError = err;
        console.warn(`Multimodal ${modelName} encountered an issue, trying fallback:`, err?.message || err);

        if (err?.message?.includes('API key') || err?.status === 401 || err?.status === 403) {
          throw new Error('Invalid API key or unauthorized request. Please check your API key.');
        }
      }
    }

    throw lastError || new Error('Failed to process document. Please try again.');
  })();

  return withTimeout(generatePromise, timeoutMs, abortController);
}

export async function generateChat(
  messages: { role: 'user' | 'model'; text: string }[],
  options?: GenerateOptions
): Promise<string> {
  const lastMessage = messages[messages.length - 1];
  return generateContent(lastMessage.text, options);
}


