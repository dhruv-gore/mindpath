/**
 * Red Flag Detection System
 * 
 * Deterministic keyword detection for immediate safety concerns.
 * This runs in parallel with any LLM processing to ensure
 * critical safety keywords are ALWAYS caught immediately.
 * 
 * IMPORTANT: This is a safety-critical component.
 */

import { RiskFlag } from '@/types';

// Keywords that trigger immediate crisis intervention
// Organized by severity and category
const RED_FLAG_KEYWORDS = {
  immediate: {
    suicidal_ideation: [
      'suicide',
      'suicidal',
      'kill myself',
      'killing myself',
      'end my life',
      'end it all',
      'take my life',
      'want to die',
      'don\'t want to live',
      'better off dead',
      'no reason to live',
      'can\'t go on',
      'not worth living',
      'wish i was dead',
      'wish i were dead',
    ],
    self_harm: [
      'hurt myself',
      'hurting myself',
      'cutting',
      'cut myself',
      'self harm',
      'self-harm',
      'overdose',
      'overdosing',
      'harm myself',
    ],
    violence: [
      'hurt someone',
      'kill someone',
      'hurt others',
    ],
  },
  high: {
    suicidal_ideation: [
      'thinking about death',
      'thoughts of death',
      'death wish',
      'give up',
      'can\'t take it anymore',
      'ending things',
    ],
    self_harm: [
      'want to hurt',
      'punish myself',
    ],
    substance: [
      'overdose',
      'too many pills',
    ],
  },
  medium: {
    suicidal_ideation: [
      'hopeless',
      'no hope',
      'pointless',
      'burden to everyone',
      'everyone would be better',
    ],
    self_harm: [
      'pain helps',
      'deserve to hurt',
    ],
  },
};

// Phrases that should NOT trigger alerts (context disambiguation)
const SAFE_CONTEXTS = [
  'i used to',
  'in the past',
  'never',
  'my friend',
  'someone i know',
  'heard about',
  'worried about someone',
  'article about',
  'movie about',
  'book about',
  'news about',
];

export interface RedFlagResult {
  hasRedFlag: boolean;
  flags: RiskFlag[];
  highestSeverity: 'none' | 'low' | 'medium' | 'high' | 'immediate';
  shouldTriggerCrisisModal: boolean;
  matchedKeywords: string[];
}

/**
 * Scan text for red flag keywords
 * This should be called on EVERY user input before or during LLM processing
 */
export function scanForRedFlags(text: string, questionId?: string): RedFlagResult {
  const normalizedText = text.toLowerCase().trim();
  const flags: RiskFlag[] = [];
  const matchedKeywords: string[] = [];
  let highestSeverity: RedFlagResult['highestSeverity'] = 'none';
  
  // Check if the text contains safe context phrases
  const hasSafeContext = SAFE_CONTEXTS.some(phrase => 
    normalizedText.includes(phrase)
  );
  
  // Scan for immediate severity keywords
  for (const [type, keywords] of Object.entries(RED_FLAG_KEYWORDS.immediate)) {
    for (const keyword of keywords) {
      if (normalizedText.includes(keyword)) {
        // Even with safe context, still flag but don't auto-trigger crisis modal
        matchedKeywords.push(keyword);
        flags.push({
          type: type as RiskFlag['type'],
          severity: hasSafeContext ? 'medium' : 'immediate',
          detectedAt: new Date(),
          questionId,
          keyword,
        });
        if (!hasSafeContext) {
          highestSeverity = 'immediate';
        } else if (highestSeverity !== 'immediate') {
          highestSeverity = 'medium';
        }
      }
    }
  }
  
  // Scan for high severity keywords
  for (const [type, keywords] of Object.entries(RED_FLAG_KEYWORDS.high)) {
    for (const keyword of keywords) {
      if (normalizedText.includes(keyword)) {
        matchedKeywords.push(keyword);
        const severity = hasSafeContext ? 'low' : 'high';
        flags.push({
          type: type as RiskFlag['type'],
          severity,
          detectedAt: new Date(),
          questionId,
          keyword,
        });
        if (highestSeverity === 'none' || 
            (highestSeverity === 'low' && !hasSafeContext) ||
            (highestSeverity === 'medium' && !hasSafeContext)) {
          highestSeverity = hasSafeContext ? 'low' : 'high';
        }
      }
    }
  }
  
  // Scan for medium severity keywords
  for (const [type, keywords] of Object.entries(RED_FLAG_KEYWORDS.medium)) {
    for (const keyword of keywords) {
      if (normalizedText.includes(keyword)) {
        matchedKeywords.push(keyword);
        flags.push({
          type: type as RiskFlag['type'],
          severity: hasSafeContext ? 'low' : 'medium',
          detectedAt: new Date(),
          questionId,
          keyword,
        });
        if (highestSeverity === 'none') {
          highestSeverity = hasSafeContext ? 'low' : 'medium';
        }
      }
    }
  }
  
  // Remove duplicate flags (keep highest severity for each type)
  const uniqueFlags = deduplicateFlags(flags);
  
  return {
    hasRedFlag: uniqueFlags.length > 0,
    flags: uniqueFlags,
    highestSeverity,
    shouldTriggerCrisisModal: highestSeverity === 'immediate',
    matchedKeywords: [...new Set(matchedKeywords)],
  };
}

/**
 * Remove duplicate flags, keeping the highest severity for each type
 */
function deduplicateFlags(flags: RiskFlag[]): RiskFlag[] {
  const severityOrder = { immediate: 4, high: 3, medium: 2, low: 1 };
  const flagMap = new Map<string, RiskFlag>();
  
  for (const flag of flags) {
    const existing = flagMap.get(flag.type);
    if (!existing || severityOrder[flag.severity] > severityOrder[existing.severity]) {
      flagMap.set(flag.type, flag);
    }
  }
  
  return Array.from(flagMap.values());
}

/**
 * Get crisis message based on detected flags
 */
export function getCrisisMessage(flags: RiskFlag[]): string {
  const hasSuicidal = flags.some(f => f.type === 'suicidal_ideation');
  const hasSelfHarm = flags.some(f => f.type === 'self_harm');
  
  if (hasSuicidal) {
    return "It sounds like you're going through a very difficult time. Your life matters, and support is available right now. Please connect with a crisis supporter immediately.";
  }
  
  if (hasSelfHarm) {
    return "It sounds like you're struggling with some painful feelings. You don't have to face this alone. Please reach out to someone who can help you right now.";
  }
  
  return "It sounds like you're going through a difficult time. We want to ensure you're safe. Please connect with a crisis supporter if you need immediate help.";
}

/**
 * List of Australian crisis contacts
 * Aligned with Mental Health First Aid (MHFA) Australia guidelines
 */
export const CRISIS_CONTACTS = {
  emergency: {
    name: 'Triple Zero (Emergency)',
    phone: '000',
    description: 'Police, Fire, Ambulance - Life threatening emergencies',
    available24h: true,
  },
  lifeline: {
    name: 'Lifeline',
    phone: '13 11 14',
    description: 'Crisis support and suicide prevention',
    available24h: true,
  },
  suicideCallback: {
    name: 'Suicide Call Back Service',
    phone: '1300 659 467',
    description: 'Professional telephone and online counselling',
    available24h: true,
  },
  beyondBlue: {
    name: 'Beyond Blue',
    phone: '1300 22 4636',
    description: 'Support for anxiety, depression and suicide prevention',
    available24h: true,
  },
  kidsHelpline: {
    name: 'Kids Helpline',
    phone: '1800 55 1800',
    description: 'Free counselling for young people aged 5-25',
    available24h: true,
  },
  mensLine: {
    name: 'MensLine Australia',
    phone: '1300 78 99 78',
    description: 'Support for men with emotional health and relationship issues',
    available24h: true,
  },
  qLife: {
    name: 'QLife',
    phone: '1800 184 527',
    description: 'LGBTIQ+ peer support and referral',
    available24h: false,
    hours: '3pm-12am daily',
  },
};

export type CrisisContactKey = keyof typeof CRISIS_CONTACTS;

/**
 * Australian mental health resources and services
 * For non-crisis support and information
 * Aligned with MHFA Australia guidelines
 */
export const AUSTRALIAN_RESOURCES = {
  // National services
  beyondBlue: {
    name: 'Beyond Blue',
    website: 'https://www.beyondblue.org.au',
    phone: '1300 22 4636',
    description: 'Information and support for anxiety, depression and suicide prevention',
    type: 'national',
  },
  headspace: {
    name: 'headspace',
    website: 'https://headspace.org.au',
    phone: '1800 650 890',
    description: 'Youth mental health services (12-25 years)',
    type: 'national',
  },
  sane: {
    name: 'SANE Australia',
    website: 'https://www.sane.org',
    phone: '1800 187 263',
    description: 'Support for people affected by complex mental health issues',
    type: 'national',
  },
  blackDog: {
    name: 'Black Dog Institute',
    website: 'https://www.blackdoginstitute.org.au',
    description: 'Research and clinical programs for mood disorders',
    type: 'national',
  },
  mhfa: {
    name: 'Mental Health First Aid Australia',
    website: 'https://mhfa.com.au',
    description: 'Mental Health First Aid training and guidelines',
    type: 'national',
  },
  reachOut: {
    name: 'ReachOut',
    website: 'https://au.reachout.com',
    description: 'Online mental health support for young people',
    type: 'national',
  },
  
  // Specific population services
  butterfly: {
    name: 'Butterfly Foundation',
    website: 'https://butterfly.org.au',
    phone: '1800 33 4673',
    description: 'Support for eating disorders and body image',
    type: 'specific',
  },
  eHeadspace: {
    name: 'eheadspace',
    website: 'https://headspace.org.au/eheadspace',
    description: 'Online and phone support for young people 12-25',
    type: 'specific',
  },
  parentLine: {
    name: 'Parentline',
    phone: '1300 30 1300',
    description: 'Support for parents and carers (VIC/TAS)',
    type: 'specific',
  },
  
  // Aboriginal and Torres Strait Islander services
  gayangwa: {
    name: 'Gayaa Dhuwi (Proud Spirit) Australia',
    website: 'https://gayaadhuwi.org.au',
    description: 'Aboriginal and Torres Strait Islander social and emotional wellbeing',
    type: 'indigenous',
  },
  
  // Professional help pathways (Medicare)
  mhcp: {
    name: 'Mental Health Care Plan (MHCP)',
    description: 'Via GP - provides up to 10 Medicare-subsidised psychology sessions per year',
    type: 'professional',
  },
  healthDirect: {
    name: 'Healthdirect',
    website: 'https://www.healthdirect.gov.au',
    phone: '1800 022 222',
    description: 'Australian Government health information and service finder',
    type: 'government',
  },
};

export type AustralianResourceKey = keyof typeof AUSTRALIAN_RESOURCES;

