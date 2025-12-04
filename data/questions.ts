/**
 * Static Assessment Questionnaire
 * 
 * Phase 1 MVP: Logic tree-based questioning
 * These questions are mapped to clinical rubrics (K10/DASS-21 standards)
 */

import { AssessmentQuestion, AssessmentDomain } from '@/types';

// Core assessment questions organized by domain
export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // Initial screening question
  {
    id: 'intro_1',
    text: "Let's start by understanding what brought you here today. How have you been feeling lately?",
    type: 'multiple_choice',
    domain: 'mood',
    options: [
      { id: 'intro_1_a', text: "I've been feeling really down or hopeless", value: 'down', score: 3 },
      { id: 'intro_1_b', text: "I've been feeling anxious or worried", value: 'anxious', score: 2 },
      { id: 'intro_1_c', text: "I've been having trouble sleeping", value: 'sleep', score: 2 },
      { id: 'intro_1_d', text: "I'm struggling with daily activities", value: 'functioning', score: 2 },
      { id: 'intro_1_e', text: "I'm not sure, but something doesn't feel right", value: 'unsure', score: 1 },
      { id: 'intro_1_f', text: "I just want to check in on my mental health", value: 'checkup', score: 0 },
    ],
  },

  // Duration question
  {
    id: 'duration_1',
    text: 'How long have you been experiencing these feelings?',
    type: 'multiple_choice',
    domain: 'duration',
    options: [
      { id: 'duration_1_a', text: 'Less than 2 weeks', value: 'less_2weeks', score: 1 },
      { id: 'duration_1_b', text: '2-4 weeks', value: '2_4weeks', score: 2 },
      { id: 'duration_1_c', text: '1-3 months', value: '1_3months', score: 3 },
      { id: 'duration_1_d', text: '3-6 months', value: '3_6months', score: 4 },
      { id: 'duration_1_e', text: 'More than 6 months', value: 'more_6months', score: 5 },
    ],
  },

  // Mood questions
  {
    id: 'mood_1',
    text: 'Over the past 2 weeks, how often have you felt down, depressed, or hopeless?',
    type: 'multiple_choice',
    domain: 'mood',
    options: [
      { id: 'mood_1_a', text: 'Not at all', value: 'not_at_all', score: 0 },
      { id: 'mood_1_b', text: 'Several days', value: 'several_days', score: 1 },
      { id: 'mood_1_c', text: 'More than half the days', value: 'more_than_half', score: 2 },
      { id: 'mood_1_d', text: 'Nearly every day', value: 'nearly_every_day', score: 3 },
    ],
  },
  {
    id: 'mood_2',
    text: 'Over the past 2 weeks, how often have you had little interest or pleasure in doing things?',
    type: 'multiple_choice',
    domain: 'mood',
    options: [
      { id: 'mood_2_a', text: 'Not at all', value: 'not_at_all', score: 0 },
      { id: 'mood_2_b', text: 'Several days', value: 'several_days', score: 1 },
      { id: 'mood_2_c', text: 'More than half the days', value: 'more_than_half', score: 2 },
      { id: 'mood_2_d', text: 'Nearly every day', value: 'nearly_every_day', score: 3 },
    ],
  },

  // Anxiety questions
  {
    id: 'anxiety_1',
    text: 'Over the past 2 weeks, how often have you felt nervous, anxious, or on edge?',
    type: 'multiple_choice',
    domain: 'anxiety',
    options: [
      { id: 'anxiety_1_a', text: 'Not at all', value: 'not_at_all', score: 0 },
      { id: 'anxiety_1_b', text: 'Several days', value: 'several_days', score: 1 },
      { id: 'anxiety_1_c', text: 'More than half the days', value: 'more_than_half', score: 2 },
      { id: 'anxiety_1_d', text: 'Nearly every day', value: 'nearly_every_day', score: 3 },
    ],
  },
  {
    id: 'anxiety_2',
    text: 'Over the past 2 weeks, how often have you been unable to stop or control worrying?',
    type: 'multiple_choice',
    domain: 'anxiety',
    options: [
      { id: 'anxiety_2_a', text: 'Not at all', value: 'not_at_all', score: 0 },
      { id: 'anxiety_2_b', text: 'Several days', value: 'several_days', score: 1 },
      { id: 'anxiety_2_c', text: 'More than half the days', value: 'more_than_half', score: 2 },
      { id: 'anxiety_2_d', text: 'Nearly every day', value: 'nearly_every_day', score: 3 },
    ],
  },
  {
    id: 'anxiety_3',
    text: 'Have you experienced any physical symptoms of anxiety? (Select all that apply)',
    type: 'multi_select',
    domain: 'anxiety',
    options: [
      { id: 'anxiety_3_a', text: 'Racing heart or palpitations', value: 'heart', score: 1 },
      { id: 'anxiety_3_b', text: 'Shortness of breath', value: 'breathing', score: 1 },
      { id: 'anxiety_3_c', text: 'Sweating or trembling', value: 'sweating', score: 1 },
      { id: 'anxiety_3_d', text: 'Muscle tension', value: 'muscle', score: 1 },
      { id: 'anxiety_3_e', text: 'Stomach problems', value: 'stomach', score: 1 },
      { id: 'anxiety_3_f', text: 'None of these', value: 'none', score: 0 },
    ],
  },

  // Sleep questions
  {
    id: 'sleep_1',
    text: 'Over the past 2 weeks, how would you describe your sleep?',
    type: 'multiple_choice',
    domain: 'sleep',
    options: [
      { id: 'sleep_1_a', text: 'Good - I sleep well most nights', value: 'good', score: 0 },
      { id: 'sleep_1_b', text: 'Trouble falling asleep', value: 'falling_asleep', score: 2 },
      { id: 'sleep_1_c', text: 'Waking up during the night', value: 'waking', score: 2 },
      { id: 'sleep_1_d', text: 'Sleeping too much', value: 'too_much', score: 2 },
      { id: 'sleep_1_e', text: 'Very poor - rarely get restful sleep', value: 'very_poor', score: 3 },
    ],
  },
  {
    id: 'sleep_2',
    text: 'How often has poor sleep affected your ability to function during the day?',
    type: 'multiple_choice',
    domain: 'sleep',
    options: [
      { id: 'sleep_2_a', text: 'Not at all', value: 'not_at_all', score: 0 },
      { id: 'sleep_2_b', text: 'Occasionally', value: 'occasionally', score: 1 },
      { id: 'sleep_2_c', text: 'Often', value: 'often', score: 2 },
      { id: 'sleep_2_d', text: 'Most of the time', value: 'most_time', score: 3 },
    ],
  },

  // Daily functioning
  {
    id: 'functioning_1',
    text: 'How much difficulty have you had with work, studies, or daily activities?',
    type: 'multiple_choice',
    domain: 'daily_functioning',
    options: [
      { id: 'functioning_1_a', text: 'No difficulty', value: 'none', score: 0 },
      { id: 'functioning_1_b', text: 'Some difficulty', value: 'some', score: 1 },
      { id: 'functioning_1_c', text: 'A lot of difficulty', value: 'lot', score: 2 },
      { id: 'functioning_1_d', text: 'Unable to do my usual activities', value: 'unable', score: 3 },
    ],
  },
  {
    id: 'functioning_2',
    text: 'Have you noticed changes in your appetite or eating habits?',
    type: 'multiple_choice',
    domain: 'daily_functioning',
    options: [
      { id: 'functioning_2_a', text: 'No change', value: 'no_change', score: 0 },
      { id: 'functioning_2_b', text: 'Eating less than usual', value: 'eating_less', score: 1 },
      { id: 'functioning_2_c', text: 'Eating more than usual', value: 'eating_more', score: 1 },
      { id: 'functioning_2_d', text: 'Significant changes affecting my health', value: 'significant', score: 2 },
    ],
  },

  // Social functioning
  {
    id: 'social_1',
    text: 'How has your connection with friends, family, or others been lately?',
    type: 'multiple_choice',
    domain: 'social',
    options: [
      { id: 'social_1_a', text: "Good - I'm staying connected", value: 'good', score: 0 },
      { id: 'social_1_b', text: 'Somewhat withdrawn', value: 'somewhat', score: 1 },
      { id: 'social_1_c', text: 'Mostly avoiding social contact', value: 'avoiding', score: 2 },
      { id: 'social_1_d', text: 'Completely isolated', value: 'isolated', score: 3 },
    ],
  },

  // Energy and fatigue
  {
    id: 'physical_1',
    text: 'How would you describe your energy levels?',
    type: 'multiple_choice',
    domain: 'physical',
    options: [
      { id: 'physical_1_a', text: 'Normal energy levels', value: 'normal', score: 0 },
      { id: 'physical_1_b', text: 'Feeling tired some of the time', value: 'some_tired', score: 1 },
      { id: 'physical_1_c', text: 'Feeling tired most of the time', value: 'mostly_tired', score: 2 },
      { id: 'physical_1_d', text: 'Exhausted - everything feels like an effort', value: 'exhausted', score: 3 },
    ],
  },

  // Safety questions - CRITICAL
  {
    id: 'safety_1',
    text: 'This is an important question for your safety. Over the past 2 weeks, have you had any thoughts of hurting yourself?',
    type: 'multiple_choice',
    domain: 'safety',
    options: [
      { id: 'safety_1_a', text: 'No, not at all', value: 'no', score: 0 },
      { id: 'safety_1_b', text: 'Fleeting thoughts, but I would never act on them', value: 'fleeting', score: 2 },
      { id: 'safety_1_c', text: 'Yes, I have been having these thoughts', value: 'yes', score: 4 },
      { id: 'safety_1_d', text: 'Yes, and I have a plan', value: 'plan', score: 5 },
    ],
    redFlagKeywords: ['hurt myself', 'hurting myself', 'self harm'],
  },
  {
    id: 'safety_2',
    text: 'Have you had any thoughts that life is not worth living?',
    type: 'multiple_choice',
    domain: 'safety',
    options: [
      { id: 'safety_2_a', text: 'No, not at all', value: 'no', score: 0 },
      { id: 'safety_2_b', text: 'Sometimes I wonder about it', value: 'sometimes', score: 2 },
      { id: 'safety_2_c', text: 'Often I feel this way', value: 'often', score: 3 },
      { id: 'safety_2_d', text: "Yes, I've thought about ending my life", value: 'ending', score: 5 },
    ],
    redFlagKeywords: ['end my life', 'ending my life', 'not worth living'],
  },

  // Support systems
  {
    id: 'support_1',
    text: 'Do you have someone you can talk to about how you\'re feeling?',
    type: 'multiple_choice',
    domain: 'social',
    options: [
      { id: 'support_1_a', text: 'Yes, I have good support', value: 'good', score: 0 },
      { id: 'support_1_b', text: 'I have some support, but not much', value: 'some', score: 1 },
      { id: 'support_1_c', text: 'No, I feel very alone', value: 'alone', score: 2 },
    ],
  },

  // Previous treatment
  {
    id: 'history_1',
    text: 'Have you received any mental health treatment before?',
    type: 'multiple_choice',
    domain: 'duration',
    options: [
      { id: 'history_1_a', text: 'No, this is my first time seeking help', value: 'first_time', score: 0 },
      { id: 'history_1_b', text: 'Yes, but not currently receiving treatment', value: 'past', score: 1 },
      { id: 'history_1_c', text: 'Yes, I am currently in treatment', value: 'current', score: 0 },
    ],
  },

  // Final check
  {
    id: 'final_1',
    text: 'Is there anything else you\'d like us to know about how you\'re feeling?',
    type: 'text',
    domain: 'mood',
  },
];

// Question flow logic - which questions to ask based on initial response
export const QUESTION_FLOWS: Record<string, string[]> = {
  // Default flow - comprehensive assessment
  default: [
    'intro_1',
    'duration_1',
    'mood_1',
    'mood_2',
    'anxiety_1',
    'anxiety_2',
    'sleep_1',
    'functioning_1',
    'social_1',
    'physical_1',
    'safety_1',
    'safety_2',
    'support_1',
    'history_1',
    'final_1',
  ],
  
  // Mood-focused flow
  down: [
    'intro_1',
    'duration_1',
    'mood_1',
    'mood_2',
    'sleep_1',
    'sleep_2',
    'functioning_1',
    'functioning_2',
    'physical_1',
    'social_1',
    'safety_1',
    'safety_2',
    'support_1',
    'history_1',
    'final_1',
  ],
  
  // Anxiety-focused flow
  anxious: [
    'intro_1',
    'duration_1',
    'anxiety_1',
    'anxiety_2',
    'anxiety_3',
    'sleep_1',
    'physical_1',
    'functioning_1',
    'social_1',
    'safety_1',
    'support_1',
    'history_1',
    'final_1',
  ],
  
  // Sleep-focused flow
  sleep: [
    'intro_1',
    'duration_1',
    'sleep_1',
    'sleep_2',
    'mood_1',
    'anxiety_1',
    'physical_1',
    'functioning_1',
    'safety_1',
    'support_1',
    'history_1',
    'final_1',
  ],
  
  // Quick check-in flow
  checkup: [
    'intro_1',
    'mood_1',
    'anxiety_1',
    'sleep_1',
    'safety_1',
    'support_1',
    'final_1',
  ],
};

// Get a question by ID
export function getQuestionById(id: string): AssessmentQuestion | undefined {
  return ASSESSMENT_QUESTIONS.find(q => q.id === id);
}

// Get the question flow based on initial response
export function getQuestionFlow(initialResponse?: string): string[] {
  if (initialResponse && QUESTION_FLOWS[initialResponse]) {
    return QUESTION_FLOWS[initialResponse];
  }
  return QUESTION_FLOWS.default;
}

// Calculate domain scores from answers
export function calculateDomainScores(answers: { questionId: string; value: string | number | string[] }[]): Record<AssessmentDomain, { score: number; maxScore: number }> {
  const domainScores: Record<AssessmentDomain, { score: number; maxScore: number }> = {
    mood: { score: 0, maxScore: 0 },
    anxiety: { score: 0, maxScore: 0 },
    sleep: { score: 0, maxScore: 0 },
    daily_functioning: { score: 0, maxScore: 0 },
    safety: { score: 0, maxScore: 0 },
    duration: { score: 0, maxScore: 0 },
    social: { score: 0, maxScore: 0 },
    physical: { score: 0, maxScore: 0 },
  };
  
  for (const answer of answers) {
    const question = getQuestionById(answer.questionId);
    if (!question || !question.options) continue;
    
    // Get the max possible score for this question
    const maxOptionScore = Math.max(...question.options.map(o => o.score || 0));
    domainScores[question.domain].maxScore += maxOptionScore;
    
    // Handle multi-select
    if (Array.isArray(answer.value)) {
      for (const val of answer.value) {
        const option = question.options.find(o => o.value === val);
        if (option?.score) {
          domainScores[question.domain].score += option.score;
        }
      }
    } else {
      const option = question.options.find(o => o.value === answer.value);
      if (option?.score) {
        domainScores[question.domain].score += option.score;
      }
    }
  }
  
  return domainScores;
}

