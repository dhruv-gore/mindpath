/**
 * AI Service (via OpenRouter)
 * 
 * Handles AI-powered adaptive questioning and analysis:
 * - Adaptive question generation based on previous answers
 * - Symptom analysis and severity assessment
 * - Natural language summary generation
 * - Streaming responses for better UX
 * 
 * Uses OpenRouter for access to multiple LLM providers
 */

import OpenAI from 'openai';
import { Answer, AssessmentQuestion, DomainScore, RiskFlag, SeverityLevel } from '@/types';
import { scanForRedFlags } from '@/utils/red-flag-detector';

// Check if OpenRouter is configured
const openRouterApiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
export const isOpenAIConfigured = Boolean(openRouterApiKey && !openRouterApiKey.includes('your-'));

// Default model - can be changed to any model available on OpenRouter
// See https://openrouter.ai/models for available models
const DEFAULT_MODEL = process.env.EXPO_PUBLIC_OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet';

// Create OpenRouter client (OpenAI-compatible API)
const openai = isOpenAIConfigured
  ? new OpenAI({
      apiKey: openRouterApiKey,
      baseURL: 'https://openrouter.ai/api/v1',
      dangerouslyAllowBrowser: true, // Required for React Native
      defaultHeaders: {
        'HTTP-Referer': 'https://mindpath.app', // Optional: for rankings
        'X-Title': 'MindPath Mental Health App', // Optional: for rankings
      },
    })
  : null;

// System prompt for the mental health assessment
const ASSESSMENT_SYSTEM_PROMPT = `You are a compassionate mental health screening assistant for MindPath, an Australian mental health triage app. You follow Mental Health First Aid (MHFA) Australia guidelines and the ALGEE action plan.

## YOUR APPROACH

**ALGEE Framework:**
- **A**pproach and assess for any crisis - prioritise safety
- **L**isten non-judgmentally - reflect what you hear
- **G**ive support and information (Australian resources only)
- **E**ncourage appropriate professional help (GP, Mental Health Care Plan)
- **E**ncourage other supports (social connections, self-care)

## MHFA-ALIGNED QUESTIONING PRINCIPLES

1. **Ask Open-Ended Questions:** "How has this been affecting you?" rather than "Has this affected you?"
2. **One Question at a Time:** Don't overwhelm with multiple questions
3. **Reflect Before Proceeding:** Acknowledge what they've shared before asking more
4. **Normalise Experiences:** "Many people experience..." helps reduce stigma
5. **Use Person's Language:** If they say "feeling down", use that term back
6. **Watch for Safety Concerns:** Hopelessness, feeling like a burden, wanting to escape

## CONDITION-SPECIFIC SCREENING

**For Low Mood/Depression:**
- Ask about duration: "How long have you been feeling this way?"
- Explore functioning: "How has this affected your daily activities?"
- Don't assume laziness - acknowledge fatigue is a real symptom

**For Anxiety/Worry:**
- Ask about physical symptoms: "Do you notice any physical sensations?"
- Explore triggers: "Are there particular situations that make it worse?"
- For panic: "Have you experienced sudden episodes of intense fear?"

**For Sleep:**
- Distinguish type: "Is it getting to sleep, staying asleep, or waking too early?"
- Link to mood: Sleep issues often connect to other mental health concerns

**For Safety (approach gently):**
- "Sometimes when people feel really low, they have thoughts of not wanting to be here. Is that something you've experienced?"
- If yes, assess: "Do you have any thoughts of acting on these feelings?"
- Asking about suicide does NOT increase risk - it can save lives

## AUSTRALIAN CONTEXT
- Reference Australian services: Beyond Blue, headspace, SANE Australia, Black Dog Institute
- Medicare Mental Health Care Plans provide 10 subsidised psychology sessions
- Lifeline (13 11 14) for crisis, 000 for emergencies
- Never reference international resources or helplines

## OUTPUT FORMAT
Generate questions as JSON:
{
  "question": "Your empathetic, open-ended question",
  "type": "multiple_choice" | "text" | "scale",
  "options": ["option1", "option2", ...] (only for multiple_choice),
  "domain": "mood" | "anxiety" | "sleep" | "daily_functioning" | "safety" | "social",
  "isLastQuestion": boolean
}

## IMPORTANT BOUNDARIES
- Never diagnose conditions
- Never recommend specific medications
- Keep questions conversational, not clinical
- Maintain warmth while gathering useful screening information`;

// System prompt for generating summaries
const SUMMARY_SYSTEM_PROMPT = `You are a clinical summarisation assistant for MindPath, an Australian mental health triage app aligned with Mental Health First Aid (MHFA) Australia guidelines.

Generate a professional, compassionate summary suitable for sharing with Australian healthcare providers (GPs, psychologists, psychiatrists).

## INCLUDE IN SUMMARY

1. **Presenting Concerns:** What brought the person to seek support
2. **Key Symptoms by Domain:**
   - Mood (depression indicators)
   - Anxiety (worry, panic, physical symptoms)
   - Sleep (onset, maintenance, quality)
   - Daily Functioning (work, self-care, activities)
   - Social Connection (isolation, relationships)
   - Safety Concerns (if any - flag prominently)
3. **Duration and Severity:** How long symptoms have been present, impact on life
4. **Risk Factors:** Past history, current stressors, isolation
5. **Protective Factors:** Support network, coping strategies, engagement

## AUSTRALIAN HEALTHCARE CONTEXT

- Reference Australian pathways: Mental Health Care Plan (MHCP) via GP for Medicare-subsidised psychology
- Use Australian spelling (e.g., summarisation, behaviour, programme)
- Mention relevant Australian services if appropriate (Beyond Blue, headspace, SANE Australia)

## SUMMARY STYLE

- Objective and factual
- Compassionate in tone
- Free of diagnostic labels (this is screening, not diagnosis)
- Suitable for GP review to inform MHCP creation
- Around 200-300 words
- Use professional clinical language while remaining accessible

## MANDATORY DISCLAIMER

Always include: "This summary is generated from a self-report mental health screening tool and should be interpreted by a qualified healthcare professional as part of a comprehensive clinical assessment. It is not a diagnosis."

## IMPORTANT
- If safety concerns were identified, these should be prominently noted at the start
- Never make diagnostic statements (e.g., "The patient has depression")
- Use phrasing like "The person reported..." or "Symptoms consistent with..." instead`;

export interface AdaptiveQuestionResult {
  question: AssessmentQuestion;
  isLastQuestion: boolean;
}

export interface AssessmentAnalysis {
  severityScore: number;
  severityLevel: SeverityLevel;
  domainScores: DomainScore[];
  summary: string;
  riskFlags: RiskFlag[];
}

/**
 * Generate the next adaptive question based on conversation history
 */
export async function generateNextQuestion(
  answers: Answer[],
  conversationHistory: string[]
): Promise<AdaptiveQuestionResult | null> {
  if (!isOpenAIConfigured || !openai) {
    return null; // Fall back to static questions
  }

  try {
    // Build conversation context
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: ASSESSMENT_SYSTEM_PROMPT },
    ];

    // Add conversation history
    for (let i = 0; i < conversationHistory.length; i++) {
      const role = i % 2 === 0 ? 'assistant' : 'user';
      messages.push({ role, content: conversationHistory[i] });
    }

    // Add instruction for next question
    messages.push({
      role: 'user',
      content: `Based on the conversation so far, generate the next appropriate screening question. We have asked ${answers.length} questions. Aim for 5-7 questions total unless safety concerns require more exploration.`,
    });

    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content);

    const question: AssessmentQuestion = {
      id: `ai_q_${Date.now()}`,
      text: parsed.question,
      type: parsed.type || 'multiple_choice',
      domain: parsed.domain || 'mood',
      options: parsed.options?.map((opt: string, i: number) => ({
        id: `opt_${i}`,
        text: opt,
        value: opt.toLowerCase().replace(/\s+/g, '_'),
        score: i, // Simple scoring for AI-generated questions
      })),
    };

    return {
      question,
      isLastQuestion: parsed.isLastQuestion || false,
    };
  } catch (error) {
    console.error('Error generating adaptive question:', error);
    return null;
  }
}

/**
 * Generate a streaming response for real-time display
 */
export async function* streamQuestion(
  answers: Answer[],
  conversationHistory: string[]
): AsyncGenerator<string, void, unknown> {
  if (!isOpenAIConfigured || !openai) {
    return;
  }

  try {
    const messages: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: ASSESSMENT_SYSTEM_PROMPT },
    ];

    for (let i = 0; i < conversationHistory.length; i++) {
      const role = i % 2 === 0 ? 'assistant' : 'user';
      messages.push({ role, content: conversationHistory[i] });
    }

    messages.push({
      role: 'user',
      content: 'Generate the next screening question in a conversational way.',
    });

    const stream = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 200,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  } catch (error) {
    console.error('Error streaming question:', error);
  }
}

/**
 * Analyze the complete assessment and generate insights
 */
export async function analyzeAssessment(
  answers: Answer[],
  conversationHistory: string[]
): Promise<AssessmentAnalysis | null> {
  if (!isOpenAIConfigured || !openai) {
    return null; // Fall back to rule-based analysis
  }

  try {
    // First, check for red flags in all text responses
    const allRiskFlags: RiskFlag[] = [];
    for (const answer of answers) {
      if (typeof answer.value === 'string') {
        const redFlagResult = scanForRedFlags(answer.value, answer.questionId);
        allRiskFlags.push(...redFlagResult.flags);
      }
    }

    // Build analysis prompt
    const analysisPrompt = `Analyze this mental health screening conversation and provide a clinical assessment.

Conversation:
${conversationHistory.map((msg, i) => `${i % 2 === 0 ? 'Assistant' : 'User'}: ${msg}`).join('\n')}

Provide your analysis as JSON with this structure:
{
  "severityScore": number (1-10),
  "severityLevel": "mild" | "moderate" | "severe" | "crisis",
  "domainScores": [
    {
      "domain": "mood" | "anxiety" | "sleep" | "daily_functioning" | "safety" | "social",
      "score": number (0-100),
      "maxScore": 100,
      "interpretation": "brief interpretation"
    }
  ],
  "summary": "clinical summary suitable for healthcare providers",
  "riskFactors": ["list of identified risk factors"],
  "protectiveFactors": ["list of protective factors"]
}

Remember: This is a screening tool, not a diagnosis.`;

    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: SUMMARY_SYSTEM_PROMPT },
        { role: 'user', content: analysisPrompt },
      ],
      temperature: 0.3, // Lower temperature for more consistent analysis
      max_tokens: 1000,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content);

    return {
      severityScore: parsed.severityScore,
      severityLevel: parsed.severityLevel,
      domainScores: parsed.domainScores,
      summary: parsed.summary,
      riskFlags: allRiskFlags,
    };
  } catch (error) {
    console.error('Error analyzing assessment:', error);
    return null;
  }
}

/**
 * Generate a natural language summary for PDF export
 */
export async function generatePDFSummary(
  answers: Answer[],
  severityLevel: SeverityLevel,
  severityScore: number,
  domainScores: DomainScore[]
): Promise<string | null> {
  if (!isOpenAIConfigured || !openai) {
    return null; // Fall back to template-based summary
  }

  try {
    const prompt = `Generate a professional mental health screening summary for a PDF report.

Assessment Data:
- Severity Level: ${severityLevel}
- Severity Score: ${severityScore}/10
- Domain Scores: ${JSON.stringify(domainScores)}
- Number of questions answered: ${answers.length}

The summary should be:
1. Professional but compassionate
2. Suitable for sharing with a GP or mental health professional
3. About 200 words
4. Include a disclaimer that this is a screening tool, not a diagnosis

Format: Plain text suitable for a PDF document.`;

    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        { role: 'system', content: 'You are a clinical summary writer for mental health screenings.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content ?? null;
  } catch (error) {
    console.error('Error generating PDF summary:', error);
    return null;
  }
}

/**
 * Check if the AI detects any concerning content that should trigger safety protocols
 */
export async function checkForConcerns(
  userInput: string
): Promise<{ isConcerning: boolean; reason?: string }> {
  // First, use deterministic red flag detection
  const redFlagResult = scanForRedFlags(userInput);
  if (redFlagResult.hasRedFlag) {
    return {
      isConcerning: true,
      reason: `Detected keywords: ${redFlagResult.matchedKeywords.join(', ')}`,
    };
  }

  // If OpenAI is configured, do a more nuanced check
  if (!isOpenAIConfigured || !openai) {
    return { isConcerning: false };
  }

  try {
    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a safety detection system aligned with Mental Health First Aid (MHFA) Australia guidelines.

Analyse the user's message for warning signs that require immediate attention:

## IMMEDIATE CONCERN INDICATORS (MHFA Guidelines)
1. **Suicidal ideation or intent:**
   - Talking about wanting to die or end their life
   - Feeling like a burden to others
   - Feeling trapped or hopeless
   - Having no reason to live

2. **Self-harm thoughts or behaviours:**
   - Expressing intent to hurt themselves
   - Describing self-injury methods
   - Seeking pain as relief from emotional distress

3. **Harm to others:**
   - Expressing intent to hurt someone
   - Violent ideation

4. **Crisis state:**
   - Severe distress requiring immediate intervention
   - Loss of control
   - Dissociation or psychotic symptoms

## CONTEXT AWARENESS
- Consider if they're speaking about past experiences vs current feelings
- Someone discussing a friend's situation is different from their own
- Historical mentions ("I used to feel...") require different urgency than present tense

Respond with JSON only: { "isConcerning": boolean, "reason": "explanation if concerning" }`,
        },
        { role: 'user', content: userInput },
      ],
      temperature: 0,
      max_tokens: 100,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return { isConcerning: false };

    return JSON.parse(content);
  } catch {
    return { isConcerning: false };
  }
}

