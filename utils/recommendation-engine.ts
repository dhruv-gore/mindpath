/**
 * Recommendation Engine
 * 
 * Matches assessment scores to appropriate Australian mental health services
 * Based on clinical guidelines and severity thresholds
 */

import { 
  SeverityLevel, 
  Recommendation, 
  ServiceTier, 
  DomainScore,
  AssessmentDomain,
  RiskFlag 
} from '@/types';
import { calculateDomainScores } from '@/data/questions';

interface ScoreResult {
  totalScore: number;
  maxPossibleScore: number;
  percentage: number;
  severityLevel: SeverityLevel;
  severityScore: number; // 1-10 scale
  domainScores: DomainScore[];
  hasSafetyRisk: boolean;
}

// Severity thresholds (percentage-based)
const SEVERITY_THRESHOLDS = {
  mild: 25,       // 0-25%
  moderate: 50,   // 26-50%
  severe: 75,     // 51-75%
  crisis: 100,    // 76-100%
};

// Domain labels for display
const DOMAIN_LABELS: Record<AssessmentDomain, string> = {
  mood: 'Mood',
  anxiety: 'Anxiety',
  sleep: 'Sleep',
  daily_functioning: 'Daily Functioning',
  safety: 'Safety Concerns',
  duration: 'Duration of Symptoms',
  social: 'Social Connection',
  physical: 'Physical Symptoms',
};

// Domain interpretation based on score percentage
function getDomainInterpretation(domain: AssessmentDomain, percentage: number): string {
  if (percentage === 0) {
    return 'No concerns identified';
  }
  if (percentage <= 25) {
    return 'Minimal concerns';
  }
  if (percentage <= 50) {
    return 'Moderate concerns - worth monitoring';
  }
  if (percentage <= 75) {
    return 'Significant concerns - professional support recommended';
  }
  return 'Serious concerns - please seek help';
}

/**
 * Calculate comprehensive scores from assessment answers
 */
export function calculateScores(
  answers: { questionId: string; value: string | number | string[] }[],
  riskFlags: RiskFlag[] = []
): ScoreResult {
  const rawScores = calculateDomainScores(answers);
  
  let totalScore = 0;
  let maxPossibleScore = 0;
  const domainScores: DomainScore[] = [];
  
  for (const [domain, scores] of Object.entries(rawScores)) {
    const percentage = scores.maxScore > 0 
      ? (scores.score / scores.maxScore) * 100 
      : 0;
    
    domainScores.push({
      domain: domain as AssessmentDomain,
      score: scores.score,
      maxScore: scores.maxScore,
      interpretation: getDomainInterpretation(domain as AssessmentDomain, percentage),
    });
    
    totalScore += scores.score;
    maxPossibleScore += scores.maxScore;
  }
  
  const percentage = maxPossibleScore > 0 
    ? (totalScore / maxPossibleScore) * 100 
    : 0;
  
  // Check for safety risks
  const safetyScore = rawScores.safety;
  const hasSafetyRisk = safetyScore.score > 0 || riskFlags.length > 0;
  
  // Determine severity level
  let severityLevel: SeverityLevel;
  if (hasSafetyRisk && (safetyScore.score >= 4 || riskFlags.some(f => f.severity === 'immediate'))) {
    severityLevel = 'crisis';
  } else if (percentage <= SEVERITY_THRESHOLDS.mild) {
    severityLevel = 'mild';
  } else if (percentage <= SEVERITY_THRESHOLDS.moderate) {
    severityLevel = 'moderate';
  } else if (percentage <= SEVERITY_THRESHOLDS.severe) {
    severityLevel = 'severe';
  } else {
    severityLevel = 'crisis';
  }
  
  // Calculate 1-10 severity score
  const severityScore = Math.round((percentage / 100) * 9) + 1;
  
  return {
    totalScore,
    maxPossibleScore,
    percentage,
    severityLevel,
    severityScore: Math.min(10, Math.max(1, severityScore)),
    domainScores,
    hasSafetyRisk,
  };
}

/**
 * Generate recommendations based on assessment results
 */
export function generateRecommendations(scoreResult: ScoreResult): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  switch (scoreResult.severityLevel) {
    case 'mild':
      recommendations.push(getMildRecommendation(scoreResult));
      break;
    case 'moderate':
      recommendations.push(getModerateRecommendation(scoreResult));
      break;
    case 'severe':
      recommendations.push(getSevereRecommendation(scoreResult));
      break;
    case 'crisis':
      recommendations.push(getCrisisRecommendation(scoreResult));
      break;
  }
  
  // Add domain-specific recommendations
  const domainRecs = getDomainRecommendations(scoreResult.domainScores);
  recommendations.push(...domainRecs);
  
  return recommendations;
}

function getMildRecommendation(scoreResult: ScoreResult): Recommendation {
  return {
    id: 'rec_mild_1',
    tier: 'self_help',
    title: 'Self-Care & Monitoring',
    description: "Your symptoms appear to be in the mild range. While it's great that you're checking in with your mental health, the good news is that self-help strategies may be enough for now. However, if symptoms persist or worsen, please see a GP.",
    urgency: 'routine',
    actionSteps: [
      {
        order: 1,
        title: 'Explore self-help resources',
        description: 'Check out the Education Hub for coping strategies and grounding techniques.',
        actionType: 'learn',
      },
      {
        order: 2,
        title: 'Create a Safety Plan',
        description: "Even when things are mild, having a safety plan ready is valuable.",
        actionType: 'learn',
      },
      {
        order: 3,
        title: 'Consider a GP check-up',
        description: 'If symptoms persist for more than 2 weeks, book a routine appointment with your GP.',
        actionType: 'book',
      },
      {
        order: 4,
        title: 'Monitor your mood',
        description: 'Retake this assessment in 1-2 weeks to track any changes.',
        actionType: 'learn',
      },
    ],
  };
}

function getModerateRecommendation(scoreResult: ScoreResult): Recommendation {
  return {
    id: 'rec_moderate_1',
    tier: 'mhcp',
    title: 'See Your GP for a Mental Health Care Plan',
    description: "Your symptoms suggest moderate distress that has been affecting your daily life. We recommend seeing a GP to discuss a Mental Health Care Plan (MHCP), which gives you access to Medicare-rebated psychology sessions.",
    urgency: 'soon',
    actionSteps: [
      {
        order: 1,
        title: 'Book a GP appointment',
        description: 'Ask for a longer appointment (double booking) to discuss mental health. Mention you want to explore a Mental Health Care Plan.',
        actionType: 'book',
      },
      {
        order: 2,
        title: 'Download your summary',
        description: 'Take your assessment summary to your GP appointment to help explain what you\'ve been experiencing.',
        actionType: 'download',
      },
      {
        order: 3,
        title: 'Ask about the MHCP',
        description: 'Your GP can create a Mental Health Care Plan, which provides 10 Medicare-subsidised psychology sessions per year.',
        actionType: 'learn',
      },
      {
        order: 4,
        title: 'Find a psychologist',
        description: 'Use our Resource Finder to locate psychologists in your area who accept MHCP referrals.',
        actionType: 'visit',
      },
    ],
  };
}

function getSevereRecommendation(scoreResult: ScoreResult): Recommendation {
  return {
    id: 'rec_severe_1',
    tier: 'psychiatrist',
    title: 'Urgent Professional Support Needed',
    description: "Your symptoms indicate significant distress that is substantially impacting your life. We strongly recommend seeing a GP urgently to discuss medication options and/or referral to a psychiatrist.",
    urgency: 'urgent',
    actionSteps: [
      {
        order: 1,
        title: 'See a GP as soon as possible',
        description: 'Book the earliest available appointment. If you can\'t get in today, consider a telehealth appointment or after-hours clinic.',
        actionType: 'book',
      },
      {
        order: 2,
        title: 'Discuss medication options',
        description: 'Your GP may recommend medication to help manage your symptoms alongside therapy.',
        actionType: 'learn',
      },
      {
        order: 3,
        title: 'Request a psychiatrist referral',
        description: 'For severe symptoms, a psychiatrist can provide specialist diagnosis and treatment.',
        actionType: 'book',
      },
      {
        order: 4,
        title: 'Set up your safety plan',
        description: 'While waiting for your appointment, complete your Safety Plan in the app.',
        actionType: 'learn',
      },
      {
        order: 5,
        title: 'If things get worse',
        description: 'If your symptoms worsen or you have thoughts of self-harm, please use the SOS button immediately.',
        actionType: 'call',
        actionData: '13 11 14',
      },
    ],
  };
}

function getCrisisRecommendation(scoreResult: ScoreResult): Recommendation {
  return {
    id: 'rec_crisis_1',
    tier: 'emergency',
    title: 'Immediate Support Available',
    description: "We're concerned about your safety and wellbeing. Please reach out for immediate support. You don't have to face this alone.",
    urgency: 'immediate',
    actionSteps: [
      {
        order: 1,
        title: 'Call Lifeline now',
        description: 'Speak to a crisis supporter who can help. They\'re available 24/7.',
        actionType: 'call',
        actionData: '13 11 14',
      },
      {
        order: 2,
        title: 'Or call 000 for emergency',
        description: 'If you are in immediate danger or have harmed yourself, call emergency services.',
        actionType: 'call',
        actionData: '000',
      },
      {
        order: 3,
        title: 'Go to your nearest Emergency Department',
        description: 'Hospital emergency departments have mental health teams who can provide immediate care.',
        actionType: 'visit',
      },
      {
        order: 4,
        title: 'Tell someone you trust',
        description: 'If possible, let a friend or family member know what you\'re going through.',
        actionType: 'learn',
      },
    ],
  };
}

function getDomainRecommendations(domainScores: DomainScore[]): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  // Check for high anxiety scores
  const anxietyScore = domainScores.find(d => d.domain === 'anxiety');
  if (anxietyScore && anxietyScore.maxScore > 0) {
    const percentage = (anxietyScore.score / anxietyScore.maxScore) * 100;
    if (percentage >= 50) {
      recommendations.push({
        id: 'rec_anxiety_1',
        tier: 'self_help',
        title: 'Anxiety Management Techniques',
        description: 'Your responses indicate significant anxiety. Learning grounding techniques and breathing exercises can help manage these symptoms.',
        urgency: 'routine',
        actionSteps: [
          {
            order: 1,
            title: 'Try the 5-4-3-2-1 grounding technique',
            description: 'This technique helps bring you back to the present moment during anxious episodes.',
            actionType: 'learn',
          },
          {
            order: 2,
            title: 'Practice deep breathing',
            description: 'Box breathing (4-4-4-4) can activate your relaxation response.',
            actionType: 'learn',
          },
        ],
      });
    }
  }
  
  // Check for sleep issues
  const sleepScore = domainScores.find(d => d.domain === 'sleep');
  if (sleepScore && sleepScore.maxScore > 0) {
    const percentage = (sleepScore.score / sleepScore.maxScore) * 100;
    if (percentage >= 50) {
      recommendations.push({
        id: 'rec_sleep_1',
        tier: 'self_help',
        title: 'Sleep Hygiene Tips',
        description: 'Poor sleep can significantly impact mental health. Improving sleep habits may help your overall wellbeing.',
        urgency: 'routine',
        actionSteps: [
          {
            order: 1,
            title: 'Establish a bedtime routine',
            description: 'Go to bed and wake up at the same time each day.',
            actionType: 'learn',
          },
          {
            order: 2,
            title: 'Limit screen time before bed',
            description: 'Avoid phones and screens for at least 30 minutes before sleep.',
            actionType: 'learn',
          },
        ],
      });
    }
  }
  
  // Check for isolation
  const socialScore = domainScores.find(d => d.domain === 'social');
  if (socialScore && socialScore.maxScore > 0) {
    const percentage = (socialScore.score / socialScore.maxScore) * 100;
    if (percentage >= 60) {
      recommendations.push({
        id: 'rec_social_1',
        tier: 'self_help',
        title: 'Building Social Connection',
        description: "Social isolation can worsen mental health symptoms. Even small connections can help.",
        urgency: 'routine',
        actionSteps: [
          {
            order: 1,
            title: 'Reach out to one person',
            description: 'Send a message to a friend or family member, even just to say hello.',
            actionType: 'learn',
          },
          {
            order: 2,
            title: 'Consider peer support',
            description: 'Organizations like SANE Australia offer peer support from people who understand.',
            actionType: 'learn',
          },
        ],
      });
    }
  }
  
  return recommendations;
}

/**
 * Generate a summary text for the PDF report
 */
export function generateSummaryText(scoreResult: ScoreResult): string {
  const { severityLevel, severityScore, domainScores, hasSafetyRisk } = scoreResult;
  
  let summary = `Assessment Severity: ${severityLevel.toUpperCase()} (Score: ${severityScore}/10)\n\n`;
  
  if (hasSafetyRisk) {
    summary += '⚠️ SAFETY CONCERNS IDENTIFIED - Please discuss with treating clinician.\n\n';
  }
  
  summary += 'Domain Analysis:\n';
  for (const domain of domainScores) {
    if (domain.maxScore > 0) {
      const percentage = Math.round((domain.score / domain.maxScore) * 100);
      summary += `• ${DOMAIN_LABELS[domain.domain]}: ${percentage}% - ${domain.interpretation}\n`;
    }
  }
  
  summary += '\nThis assessment was conducted using the MindPath screening tool. ';
  summary += 'Results should be interpreted by a qualified healthcare professional ';
  summary += 'as part of a comprehensive clinical assessment.';
  
  return summary;
}

/**
 * Get recommended service tier explanation
 */
export function getServiceTierExplanation(tier: ServiceTier): string {
  const explanations: Record<ServiceTier, string> = {
    self_help: 'Self-help resources and monitoring may be sufficient at this time, but professional support is available if needed.',
    gp: 'Your GP (General Practitioner) can provide initial assessment, support, and referrals to specialists if needed.',
    mhcp: 'A Mental Health Care Plan from your GP provides access to 10 Medicare-subsidised psychology sessions per year.',
    psychologist: 'A psychologist provides therapy and evidence-based treatments for mental health conditions.',
    psychiatrist: 'A psychiatrist is a medical doctor who specializes in mental health and can prescribe medication.',
    crisis_team: 'Mental health crisis teams provide urgent assessment and short-term support in the community.',
    emergency: 'Emergency departments provide immediate care for mental health crises and safety concerns.',
  };
  
  return explanations[tier];
}

