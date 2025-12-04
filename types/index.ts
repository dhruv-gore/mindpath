/**
 * MindPath Type Definitions
 */

// Severity levels for mental health assessments
export type SeverityLevel = 'mild' | 'moderate' | 'severe' | 'crisis';

// Question types for the adaptive questionnaire
export type QuestionType = 
  | 'text' 
  | 'multiple_choice' 
  | 'scale' 
  | 'yes_no' 
  | 'multi_select';

// Assessment question structure
export interface AssessmentQuestion {
  id: string;
  text: string;
  type: QuestionType;
  domain: AssessmentDomain;
  options?: QuestionOption[];
  scaleMin?: number;
  scaleMax?: number;
  scaleLabels?: { min: string; max: string };
  followUpQuestions?: ConditionalQuestion[];
  redFlagKeywords?: string[];
}

// Conditional follow-up questions
export interface ConditionalQuestion {
  condition: {
    questionId: string;
    operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan';
    value: string | number;
  };
  questionId: string;
}

// Question options for multiple choice
export interface QuestionOption {
  id: string;
  text: string;
  value: string | number;
  score?: number; // For severity scoring
}

// Assessment domains based on clinical categories
export type AssessmentDomain = 
  | 'mood'
  | 'anxiety'
  | 'sleep'
  | 'daily_functioning'
  | 'safety'
  | 'duration'
  | 'social'
  | 'physical';

// User answer to a question
export interface Answer {
  questionId: string;
  value: string | number | string[];
  timestamp: Date;
  domain: AssessmentDomain;
}

// Full assessment session
export interface Assessment {
  id: string;
  userId?: string;
  startedAt: Date;
  completedAt?: Date;
  answers: Answer[];
  severityScore?: number;
  severityLevel?: SeverityLevel;
  domains: DomainScore[];
  recommendations?: Recommendation[];
  summary?: string;
  riskFlags: RiskFlag[];
}

// Score per domain
export interface DomainScore {
  domain: AssessmentDomain;
  score: number;
  maxScore: number;
  interpretation: string;
}

// Risk flags detected during assessment
export interface RiskFlag {
  type: 'suicidal_ideation' | 'self_harm' | 'substance' | 'violence' | 'other';
  severity: 'low' | 'medium' | 'high' | 'immediate';
  detectedAt: Date;
  questionId?: string;
  keyword?: string;
}

// Recommendation from the engine
export interface Recommendation {
  id: string;
  tier: ServiceTier;
  title: string;
  description: string;
  urgency: 'routine' | 'soon' | 'urgent' | 'immediate';
  actionSteps: ActionStep[];
  resources?: Resource[];
}

// Service tiers in Australian mental health system
export type ServiceTier = 
  | 'self_help'
  | 'gp'
  | 'mhcp' // Mental Health Care Plan
  | 'psychologist'
  | 'psychiatrist'
  | 'crisis_team'
  | 'emergency';

// Action steps for recommendations
export interface ActionStep {
  order: number;
  title: string;
  description: string;
  actionType?: 'call' | 'book' | 'download' | 'visit' | 'learn';
  actionData?: string; // Phone number, URL, etc.
}

// Healthcare resource/service
export interface Resource {
  id: string;
  name: string;
  type: ResourceType;
  address?: string;
  phone?: string;
  website?: string;
  latitude?: number;
  longitude?: number;
  distance?: number; // km from user
  bulkBilling?: boolean;
  telehealth?: boolean;
  waitTime?: string;
  openNow?: boolean;
  rating?: number;
}

export type ResourceType = 
  | 'gp'
  | 'psychologist'
  | 'psychiatrist'
  | 'headspace'
  | 'hospital_ed'
  | 'crisis_service'
  | 'counsellor'
  | 'community_health';

// Safety Plan
export interface SafetyPlan {
  id: string;
  userId?: string;
  createdAt: Date;
  updatedAt: Date;
  warningSigns: string[];
  copingStrategies: string[];
  reasonsToLive: string[];
  distractions: string[];
  peopleToCall: SafetyContact[];
  professionals: SafetyContact[];
  safeEnvironment: string[];
  emergencyContacts: EmergencyContact[];
}

export interface SafetyContact {
  name: string;
  phone?: string;
  relationship?: string;
  notes?: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  description: string;
  available24h: boolean;
}

// User profile
export interface UserProfile {
  id: string;
  email?: string;
  displayName?: string;
  postcode?: string;
  createdAt: Date;
  lastActiveAt: Date;
  hasCompletedOnboarding: boolean;
  preferences: UserPreferences;
}

export interface UserPreferences {
  notifications: boolean;
  darkMode: 'system' | 'light' | 'dark';
  fontSize: 'normal' | 'large' | 'extra_large';
  hapticFeedback: boolean;
  analyticsOptIn: boolean;
}

// Education content
export interface EducationModule {
  id: string;
  title: string;
  category: EducationCategory;
  summary: string;
  content: string; // Markdown or HTML
  readTime: number; // minutes
  icon?: string;
}

export type EducationCategory = 
  | 'service_types'
  | 'system_navigation'
  | 'finances'
  | 'self_help'
  | 'understanding_conditions';

// PDF Summary data
export interface AssessmentSummary {
  patientName?: string;
  dateOfAssessment: Date;
  presentingSymptoms: string;
  severityScore: number;
  severityLevel: SeverityLevel;
  domainScores: DomainScore[];
  riskAssessment: string;
  recommendations: Recommendation[];
  disclaimerAccepted: boolean;
}

// App state types
export interface AppState {
  isOnboarded: boolean;
  currentAssessment?: Assessment;
  safetyPlan?: SafetyPlan;
  user?: UserProfile;
  location?: {
    latitude: number;
    longitude: number;
    postcode?: string;
  };
}

// Crisis modal state
export interface CrisisModalState {
  visible: boolean;
  triggeredBy: 'manual' | 'keyword' | 'assessment';
  keyword?: string;
  currentLocation?: string;
}

// Navigation types
export type RootStackParamList = {
  '(tabs)': undefined;
  'modal': undefined;
  'onboarding': undefined;
  'assessment': undefined;
  'results': { assessmentId: string };
  'resource-detail': { resourceId: string };
  'education-article': { articleId: string };
  'safety-plan': undefined;
  'crisis': { triggeredBy: string };
};

