/**
 * generate-quiz Edge Function
 *
 * Proxies requests to LLM APIs (OpenAI/DeepSeek/Qwen),
 * validates responses, and returns formatted quiz questions.
 * Falls back to embedded mini-bank on any failure.
 */

// Import pure functions (shared with testable module)
import { buildEdgeFunctionPrompt, validateQuizResponse, getFallbackQuestions } from './pure.js';

interface QuizQuestion {
  id: string;
  type?: string;
  category: string;
  question: string;
  options: string[];
  correctAnswer: number | string;
  explanation: string;
  hint?: string;
  difficulty?: number;
  sourceWords?: string[];
}

interface GenerateQuizBody {
  memberId: string;
  role: string;
  diaryLog: { learned?: string; difficulty?: string; story?: string };
  notebook?: Array<{ word: string; count: number; sample: string }>;
  abilityModel?: object | null;
  count?: number;
}

interface SuccessResponse {
  success: true;
  questions: Array<{
    id: string;
    type: string;
    category: string;
    question: string;
    options: string[];
    correctAnswer: number | string;
    explanation: string;
    hint?: string;
    difficulty?: number;
    sourceWords?: string[];
  }>;
  fallbackUsed: boolean;
  warning?: string;
}

interface ErrorResponse {
  success: false;
  error: string;
  questions: QuizQuestion[];
  fallbackUsed: true;
}

Deno.serve(async (req: Request): Promise<Response> => {
  try {
    // Only allow POST
    if (req.method !== 'POST') {
      return Response.json(
        { success: false, error: 'Method not allowed', questions: [], fallbackUsed: false } as ErrorResponse,
        { status: 405 }
      );
    }

    let body: GenerateQuizBody;
    try {
      body = await req.json();
    } catch {
      return Response.json(
        { success: false, error: 'Invalid JSON body', questions: [], fallbackUsed: false } as ErrorResponse,
        { status: 400 }
      );
    }

    const { count = 8 } = body;

    // Check if LLM API key is configured
    const llmProvider = Deno.env.get('LLM_PROVIDER') || 'openai';
    const apiKey = Deno.env.get(llmProvider.toUpperCase() + '_API_KEY');

    if (!apiKey) {
      console.log('[generate-quiz] No LLM API key configured, using fallback bank');
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'No LLM API configured, using fallback bank',
      } as SuccessResponse);
    }

    // Build prompt
    const prompt = buildEdgeFunctionPrompt(body);

    // Call LLM API
    let llmResponse: Response;

    try {
      switch (llmProvider) {
        case 'deepseek':
          llmResponse = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: Deno.env.get('DEEPSEEK_MODEL') || 'deepseek-chat',
              messages: [{ role: 'user', content: prompt }],
              temperature: 0.7,
              max_tokens: 4096,
            }),
          });
          break;

        case 'qwen':
          llmResponse = await fetch('https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: Deno.env.get('QWEN_MODEL') || 'qwen-max',
              input: { messages: [{ role: 'user', content: prompt }] },
              parameters: { temperature: 0.7, max_tokens: 4096, result_format: 'message' },
            }),
          });
          break;

        case 'openai':
        default:
          llmResponse = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini',
              messages: [{ role: 'user', content: prompt }],
              temperature: 0.7,
              max_tokens: 4096,
            }),
          });
          break;
      }
    } catch (fetchError) {
      console.error('[generate-quiz] LLM fetch failed:', fetchError);
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'LLM API connection failed, using fallback bank',
      } as SuccessResponse);
    }

    if (!llmResponse.ok) {
      const errText = await llmResponse.text().catch(() => 'Unknown error');
      console.error('[generate-quiz] LLM API error:', llmResponse.status, errText);
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: `LLM API returned HTTP ${llmResponse.status}, using fallback`,
      } as SuccessResponse);
    }

    // Parse response
    let llmData: unknown;
    try {
      llmData = await llmResponse.json();
    } catch {
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'Failed to parse LLM response, using fallback',
      } as SuccessResponse);
    }

    // Extract content from provider-specific response format
    let rawContent: string;

    if (llmProvider === 'qwen') {
      // Qwen/DashScope format
      const qwenData = llmData as { output?: { choices?: Array<{ message?: { content?: string }> }> } };
      rawContent = qwenData.output?.choices?.[0]?.message?.content || '';
    } else {
      // OpenAI/DeepSeek compatible format
      const openaiData = llmData as { choices?: Array<{ message?: { content?: string }> } };
      rawContent = openaiData.choices?.[0]?.message?.content || '';
    }

    if (!rawContent) {
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'Empty LLM response content, using fallback',
      } as SuccessResponse);
    }

    // Try to parse JSON from response (strip markdown code blocks if present)
    let questions: unknown;

    // Strip markdown code block markers if present
    let cleanedContent = rawContent.trim();
    if (cleanedContent.startsWith('```')) {
      cleanedContent = cleanedContent.replace(/^```(?:json)?\n?/, '').replace(/\n?```\s*$/, '');
    }

    try {
      questions = JSON.parse(cleanedContent);
    } catch {
      console.error('[generate-quiz] Failed to parse LLM response as JSON');
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'LLM returned non-JSON, using fallback',
      } as SuccessResponse);
    }

    // Validate response structure
    const validation = validateQuizResponse(questions as QuizQuestion[]);

    if (!validation.valid) {
      console.error('[generate-quiz] Validation errors:', validation.errors);
      // Return valid questions if some are valid, otherwise fallback
      // For now, use partial results or full fallback
      const fallback = getFallbackQuestions(count);
      return Response.json({
        success: true,
        questions: fallback,
        fallbackUsed: true,
        warning: 'LLM response validation failed, using fallback',
      } as SuccessResponse);
    }

    // Safety check: filter out potentially inappropriate content (basic)
    const safeQuestions = (questions as QuizQuestion[]).filter(q => {
      // Basic safety filter — ensure no obvious bad patterns
      const text = (q.question + ' ' + q.options.join(' ') + ' ' + q.explanation).toLowerCase();
      // This is a basic filter — production should use proper content moderation API
      return !text.includes('kill') && !text.includes('violence') && !text.includes('inappropriate');
    });

    const finalQuestions = safeQuestions.length > 0 ? safeQuestions : getFallbackQuestions(count);

    return Response.json({
      success: true,
      questions: finalQuestions,
      fallbackUsed: safeQuestions.length === 0,
    } as SuccessResponse);

  } catch (error) {
    console.error('[generate-quiz] Unhandled error:', error);
    const fallback = getFallbackQuestions(8);
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      questions: fallback,
      fallbackUsed: true,
    } as ErrorResponse, { status: 500 });
  }
});
