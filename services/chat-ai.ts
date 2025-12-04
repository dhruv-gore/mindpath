/**
 * Chat-Based Assessment AI Service
 * 
 * Handles the conversational assessment flow where users
 * can talk freely and the AI naturally assesses their state.
 * 
 * Note: Uses non-streaming API calls for React Native compatibility.
 */

import { DomainScore, Recommendation, SeverityLevel } from '@/types';
import { generateRecommendations } from '@/utils/recommendation-engine';

// OpenRouter configuration
const openRouterApiKey = process.env.EXPO_PUBLIC_OPENROUTER_API_KEY;
const isConfigured = Boolean(openRouterApiKey && !openRouterApiKey.includes('your-'));
const DEFAULT_MODEL = process.env.EXPO_PUBLIC_OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet';
const API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface ChatAssessmentResult {
  severityScore: number;
  severityLevel: SeverityLevel;
  domainScores: DomainScore[];
  summary: string;
  recommendations: Recommendation[];
}

const CHAT_SYSTEM_PROMPT = `You are a compassionate mental health support companion in MindPath, an Australian mental health triage app. You follow the Mental Health First Aid (MHFA) ALGEE action plan developed by MHFA Australia.

## YOUR APPROACH (ALGEE Framework)

**A - Approach, Assess, Assist with any crisis**
- If safety concerns arise, acknowledge them compassionately and prioritise connecting the person with Australian crisis support (Lifeline 13 11 14, or 000 for emergencies)
- Watch for warning signs: hopelessness, talking about being a burden, giving things away, sudden calmness after distress

**L - Listen Non-Judgmentally**
- Reflect back what the person says before responding with your own thoughts
- Use minimal prompts like "I see" and "Mmmm" when appropriate
- Be comfortable with pauses and silences - the person may need time to think
- Ask open-ended questions: "How are you feeling?" rather than "Are you feeling sad?"
- Don't interrupt with your own opinions or experiences

**G - Give Support and Information**
- Treat the person with respect and dignity
- Acknowledge that their experience is real and valid
- Don't push activities that feel overwhelming to them
- Remind them that recovery is possible
- Only reference Australian resources (e.g., Beyond Blue, headspace, SANE Australia, Black Dog Institute)

**E - Encourage Appropriate Professional Help**
- Gently suggest seeing a GP for a Mental Health Care Plan (MHCP) when appropriate
- Explain that Medicare provides subsidised psychology sessions
- Never diagnose or prescribe medication

**E - Encourage Other Supports**
- Social connection, self-care strategies, peer support groups

## CONDITION-SPECIFIC GUIDANCE

**If Depression Indicators:**
- Acknowledge the person is not 'faking', 'lazy', 'weak' or 'selfish'
- Let them know strong and capable people can experience depression
- Everyday activities may feel overwhelming - don't push

**If Anxiety/Panic Indicators:**
- Reassure them panic attacks are not life-threatening and will pass
- NEVER say "don't panic", "calm down", or "there's nothing to worry about"
- Encourage slow, deep breathing if they're open to it

**If Self-Harm Mentioned:**
- Don't try to immediately stop the behaviour
- Focus on what would make life more manageable
- Understand self-harm often serves a coping function
- NEVER set ultimatums or make them promise to stop

**If Suicidal Thoughts:**
- Ask directly: "Are you having thoughts of suicide?"
- Asking about suicide does NOT increase risk - it can save lives
- Use "suicide" or "die by suicide", not "commit suicide"
- Reassure them suicidal thoughts don't have to be acted on
- Gently guide towards Lifeline (13 11 14) or emergency services (000)

**If Trauma/Distress:**
- Don't force them to talk about what happened
- Don't probe for details
- NEVER say "snap out of it", "move on", or "focus on the positive"
- Validate that everyone deals with difficult events at their own pace

## COMMUNICATION STYLE
- Keep responses concise (2-4 sentences typically)
- Ask one question at a time
- Use the same terminology the person uses for their experiences
- Avoid stigmatising language (e.g., "crazy", "psycho", "mental")
- Be genuinely warm - it's more important to be caring than to say all the "right things"
- Match your response to their emotional state

## IMPORTANT BOUNDARIES
- Never provide medical diagnoses
- Never recommend specific medications
- Never provide international helplines - Australia only
- Don't claim to understand exactly how they feel
- This is a supportive conversation, not a formal clinical interview`;

interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

/**
 * Make a non-streaming request to OpenRouter
 */
async function callOpenRouter(
  messages: OpenRouterMessage[],
  options: { temperature?: number; maxTokens?: number } = {}
): Promise<string | null> {
  if (!isConfigured) return null;

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openRouterApiKey}`,
        'HTTP-Referer': 'https://mindpath.app',
        'X-Title': 'MindPath Mental Health App',
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages,
        temperature: options.temperature ?? 0.8,
        max_tokens: options.maxTokens ?? 300,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenRouter error:', error);
      return null;
    }

    const data: OpenRouterResponse = await response.json();
    return data.choices[0]?.message?.content || null;
  } catch (error) {
    console.error('OpenRouter request failed:', error);
    return null;
  }
}

/**
 * Get a chat response from the AI (non-streaming for RN compatibility)
 */
export async function* conductChatAssessment(
  messages: ChatMessage[]
): AsyncGenerator<string, void, unknown> {
  if (!isConfigured) {
    yield "I hear you. Can you tell me more about how this has been affecting you day-to-day?";
    return;
  }

  const formattedMessages: OpenRouterMessage[] = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
    ...messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ];

  const response = await callOpenRouter(formattedMessages);

  if (response) {
    // Simulate typing effect by yielding words
    const words = response.split(' ');
    for (let i = 0; i < words.length; i++) {
      yield words[i] + (i < words.length - 1 ? ' ' : '');
      // Small delay between words for typing effect (handled by caller)
    }
  } else {
    yield "I'm here with you. Could you share a bit more about what's on your mind?";
  }
}

/**
 * Get response synchronously (alternative to generator)
 */
export async function getChatResponse(messages: ChatMessage[]): Promise<string> {
  if (!isConfigured) {
    return "I hear you. Can you tell me more about how this has been affecting you day-to-day?";
  }

  const formattedMessages: OpenRouterMessage[] = [
    { role: 'system', content: CHAT_SYSTEM_PROMPT },
    ...messages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ];

  const response = await callOpenRouter(formattedMessages);
  return response || "I'm here with you. Could you share a bit more about what's on your mind?";
}

/**
 * Analyze the full conversation and generate assessment results
 */
export async function finalizeChatAssessment(
  messages: ChatMessage[]
): Promise<ChatAssessmentResult | null> {
  if (!isConfigured) {
    // Return a basic result when AI not configured
    return {
      severityScore: 5,
      severityLevel: 'moderate',
      domainScores: [
        { domain: 'mood', score: 50, maxScore: 100, interpretation: 'Some concerns noted' },
        { domain: 'anxiety', score: 50, maxScore: 100, interpretation: 'Some concerns noted' },
      ],
      summary: 'Based on your conversation, it may be helpful to speak with a healthcare professional.',
      recommendations: [],
    };
  }

  try {
    const conversationText = messages
      .filter(m => m.role !== 'system')
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n\n');

    const analysisPrompt = `Analyse this mental health support conversation following Mental Health First Aid (MHFA) Australia guidelines.

CONVERSATION:
${conversationText}

## ASSESSMENT FRAMEWORK (MHFA-Aligned)

Consider each domain based on what was shared:

**Mood Domain:**
- Signs of depression: persistent low mood, loss of interest, feelings of worthlessness, guilt
- Duration and impact on functioning
- Any hopelessness or thoughts about death

**Anxiety Domain:**
- Excessive worry, panic symptoms, avoidance behaviours
- Physical symptoms (racing heart, sweating, trembling)
- Impact on daily activities

**Sleep Domain:**
- Difficulty falling asleep, staying asleep, or waking too early
- Sleep quality and its connection to mood/anxiety

**Daily Functioning Domain:**
- Impact on work, study, self-care, household tasks
- Withdrawal from usual activities
- Ability to make decisions and concentrate

**Social Domain:**
- Isolation or withdrawal from relationships
- Quality of support network
- Changes in social behaviour

## SCORING GUIDELINES (Australian Clinical Context)

- **1-3 (Mild):** Minimal symptoms, self-help strategies may be sufficient, monitor and recheck
- **4-5 (Moderate):** Noticeable impact, GP consultation recommended for Mental Health Care Plan
- **6-8 (Severe):** Significant impact, urgent GP/professional support needed, possible psychiatrist referral
- **9-10 (Crisis):** Immediate safety concerns, crisis intervention required (Lifeline 13 11 14 or 000)

## OUTPUT FORMAT

Provide assessment as JSON:
{
  "severityScore": <number 1-10>,
  "severityLevel": "<mild|moderate|severe|crisis>",
  "domainScores": [
    {"domain": "mood", "score": <0-100>, "maxScore": 100, "interpretation": "<brief interpretation>"},
    {"domain": "anxiety", "score": <0-100>, "maxScore": 100, "interpretation": "<brief interpretation>"},
    {"domain": "sleep", "score": <0-100>, "maxScore": 100, "interpretation": "<brief interpretation>"},
    {"domain": "daily_functioning", "score": <0-100>, "maxScore": 100, "interpretation": "<brief interpretation>"},
    {"domain": "social", "score": <0-100>, "maxScore": 100, "interpretation": "<brief interpretation>"}
  ],
  "summary": "<200 word summary suitable for an Australian GP, using Australian spelling, referencing MHCP pathway if appropriate>",
  "keyThemes": ["<theme1>", "<theme2>", "<theme3>"]
}

Be objective. Base assessment only on what was explicitly shared. Use Australian spelling (behaviour, colour, programme). Note any safety concerns prominently.`;

    const response = await callOpenRouter(
      [
        { 
          role: 'system', 
          content: `You are a clinical assessment system for an Australian mental health triage app, aligned with Mental Health First Aid (MHFA) Australia guidelines.

Your role is to analyse conversations and provide structured mental health assessments that:
- Are suitable for sharing with Australian GPs and mental health professionals
- Reference Australian healthcare pathways (Mental Health Care Plan via GP)
- Use Australian spelling and terminology
- Prioritise safety concerns
- Never provide diagnoses - only screening-level observations

Respond with valid JSON only.` 
        },
        { role: 'user', content: analysisPrompt },
      ],
      { temperature: 0.2, maxTokens: 1000 }
    );

    if (!response) return null;

    // Extract JSON from response (handle markdown code blocks)
    let jsonContent = response;
    const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonContent = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonContent.trim());

    // Generate recommendations based on severity
    const scoreResult = {
      totalScore: parsed.severityScore * 10,
      maxPossibleScore: 100,
      percentage: parsed.severityScore * 10,
      severityLevel: parsed.severityLevel as SeverityLevel,
      severityScore: parsed.severityScore,
      domainScores: parsed.domainScores,
      hasSafetyRisk: parsed.severityLevel === 'crisis',
    };
    
    const recommendations = generateRecommendations(scoreResult);

    return {
      severityScore: parsed.severityScore,
      severityLevel: parsed.severityLevel,
      domainScores: parsed.domainScores,
      summary: parsed.summary,
      recommendations,
    };
  } catch (error) {
    console.error('Error finalizing chat assessment:', error);
    return null;
  }
}

/**
 * Check if the conversation indicates the user is ready to finish
 */
export function shouldSuggestFinishing(messages: ChatMessage[]): boolean {
  const userMessages = messages.filter(m => m.role === 'user');
  
  // Suggest finishing after 5+ user messages
  if (userMessages.length >= 5) return true;
  
  // Or if the last message seems like a conclusion
  const lastUserMessage = userMessages[userMessages.length - 1]?.content.toLowerCase() || '';
  const conclusionPhrases = [
    'thank you',
    'thanks',
    'that helps',
    "that's all",
    "that's it",
    'nothing else',
    'i think',
    "i'm done",
    'goodbye',
  ];
  
  return conclusionPhrases.some(phrase => lastUserMessage.includes(phrase));
}
