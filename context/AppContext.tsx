/**
 * App Context Provider
 * 
 * Global state management for the MindPath app
 * Handles assessment state, user data, and crisis modal visibility
 */

import React, { createContext, useContext, useReducer, ReactNode, useCallback } from 'react';
import { Assessment, SafetyPlan, UserProfile, RiskFlag, Answer, SeverityLevel } from '@/types';
import { scanForRedFlags, RedFlagResult } from '@/utils/red-flag-detector';
import { calculateScores, generateRecommendations } from '@/utils/recommendation-engine';

// State shape
interface AppState {
  // User and onboarding
  isOnboarded: boolean;
  user: UserProfile | null;
  postcode: string | null;
  
  // Current assessment
  currentAssessment: Assessment | null;
  assessmentHistory: Assessment[];
  
  // Safety plan
  safetyPlan: SafetyPlan | null;
  
  // Crisis modal
  crisisModalVisible: boolean;
  crisisTriggeredBy: 'manual' | 'keyword' | 'assessment';
  detectedFlags: RiskFlag[];
  
  // Location
  location: {
    latitude: number;
    longitude: number;
    postcode?: string;
  } | null;
}

// Actions
type AppAction =
  | { type: 'SET_ONBOARDED'; payload: boolean }
  | { type: 'SET_USER'; payload: UserProfile | null }
  | { type: 'SET_POSTCODE'; payload: string }
  | { type: 'START_ASSESSMENT' }
  | { type: 'ADD_ANSWER'; payload: Answer }
  | { type: 'COMPLETE_ASSESSMENT' }
  | { type: 'RESET_ASSESSMENT' }
  | { type: 'ADD_RISK_FLAG'; payload: RiskFlag }
  | { type: 'SHOW_CRISIS_MODAL'; payload: { triggeredBy: 'manual' | 'keyword' | 'assessment'; flags?: RiskFlag[] } }
  | { type: 'HIDE_CRISIS_MODAL' }
  | { type: 'SET_SAFETY_PLAN'; payload: SafetyPlan }
  | { type: 'SET_LOCATION'; payload: { latitude: number; longitude: number; postcode?: string } }
  | { type: 'LOAD_ASSESSMENT_HISTORY'; payload: Assessment[] };

// Initial state
const initialState: AppState = {
  isOnboarded: false,
  user: null,
  postcode: null,
  currentAssessment: null,
  assessmentHistory: [],
  safetyPlan: null,
  crisisModalVisible: false,
  crisisTriggeredBy: 'manual',
  detectedFlags: [],
  location: null,
};

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_ONBOARDED':
      return { ...state, isOnboarded: action.payload };
    
    case 'SET_USER':
      return { ...state, user: action.payload };
    
    case 'SET_POSTCODE':
      return { ...state, postcode: action.payload };
    
    case 'START_ASSESSMENT':
      return {
        ...state,
        currentAssessment: {
          id: `assessment_${Date.now()}`,
          startedAt: new Date(),
          answers: [],
          domains: [],
          riskFlags: [],
        },
      };
    
    case 'ADD_ANSWER':
      if (!state.currentAssessment) return state;
      return {
        ...state,
        currentAssessment: {
          ...state.currentAssessment,
          answers: [...state.currentAssessment.answers, action.payload],
        },
      };
    
    case 'COMPLETE_ASSESSMENT':
      if (!state.currentAssessment) return state;
      
      // Calculate scores and generate recommendations
      const answersForScoring = state.currentAssessment.answers.map(a => ({
        questionId: a.questionId,
        value: a.value,
      }));
      const scoreResult = calculateScores(answersForScoring, state.currentAssessment.riskFlags);
      const recommendations = generateRecommendations(scoreResult);
      
      const completedAssessment: Assessment = {
        ...state.currentAssessment,
        completedAt: new Date(),
        severityScore: scoreResult.severityScore,
        severityLevel: scoreResult.severityLevel,
        domains: scoreResult.domainScores,
        recommendations,
      };
      
      return {
        ...state,
        currentAssessment: completedAssessment,
        assessmentHistory: [completedAssessment, ...state.assessmentHistory],
      };
    
    case 'RESET_ASSESSMENT':
      return { ...state, currentAssessment: null };
    
    case 'ADD_RISK_FLAG':
      if (!state.currentAssessment) return state;
      return {
        ...state,
        currentAssessment: {
          ...state.currentAssessment,
          riskFlags: [...state.currentAssessment.riskFlags, action.payload],
        },
      };
    
    case 'SHOW_CRISIS_MODAL':
      return {
        ...state,
        crisisModalVisible: true,
        crisisTriggeredBy: action.payload.triggeredBy,
        detectedFlags: action.payload.flags || [],
      };
    
    case 'HIDE_CRISIS_MODAL':
      return {
        ...state,
        crisisModalVisible: false,
        detectedFlags: [],
      };
    
    case 'SET_SAFETY_PLAN':
      return { ...state, safetyPlan: action.payload };
    
    case 'SET_LOCATION':
      return { ...state, location: action.payload };
    
    case 'LOAD_ASSESSMENT_HISTORY':
      return { ...state, assessmentHistory: action.payload };
    
    default:
      return state;
  }
}

// Context type
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  // Helper functions
  startAssessment: () => void;
  addAnswer: (answer: Answer) => RedFlagResult;
  completeAssessment: () => void;
  resetAssessment: () => void;
  showCrisisModal: (triggeredBy: 'manual' | 'keyword' | 'assessment', flags?: RiskFlag[]) => void;
  hideCrisisModal: () => void;
  checkForRedFlags: (text: string, questionId?: string) => RedFlagResult;
}

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider component
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const startAssessment = useCallback(() => {
    dispatch({ type: 'START_ASSESSMENT' });
  }, []);

  const addAnswer = useCallback((answer: Answer): RedFlagResult => {
    dispatch({ type: 'ADD_ANSWER', payload: answer });
    
    // Check for red flags in text answers
    if (typeof answer.value === 'string') {
      const result = scanForRedFlags(answer.value, answer.questionId);
      
      if (result.hasRedFlag) {
        for (const flag of result.flags) {
          dispatch({ type: 'ADD_RISK_FLAG', payload: flag });
        }
        
        if (result.shouldTriggerCrisisModal) {
          dispatch({ 
            type: 'SHOW_CRISIS_MODAL', 
            payload: { triggeredBy: 'keyword', flags: result.flags } 
          });
        }
      }
      
      return result;
    }
    
    return {
      hasRedFlag: false,
      flags: [],
      highestSeverity: 'none',
      shouldTriggerCrisisModal: false,
      matchedKeywords: [],
    };
  }, []);

  const completeAssessment = useCallback(() => {
    dispatch({ type: 'COMPLETE_ASSESSMENT' });
  }, []);

  const resetAssessment = useCallback(() => {
    dispatch({ type: 'RESET_ASSESSMENT' });
  }, []);

  const showCrisisModal = useCallback((
    triggeredBy: 'manual' | 'keyword' | 'assessment',
    flags?: RiskFlag[]
  ) => {
    dispatch({ type: 'SHOW_CRISIS_MODAL', payload: { triggeredBy, flags } });
  }, []);

  const hideCrisisModal = useCallback(() => {
    dispatch({ type: 'HIDE_CRISIS_MODAL' });
  }, []);

  const checkForRedFlags = useCallback((text: string, questionId?: string): RedFlagResult => {
    const result = scanForRedFlags(text, questionId);
    
    if (result.shouldTriggerCrisisModal) {
      dispatch({ 
        type: 'SHOW_CRISIS_MODAL', 
        payload: { triggeredBy: 'keyword', flags: result.flags } 
      });
    }
    
    return result;
  }, []);

  const value: AppContextType = {
    state,
    dispatch,
    startAssessment,
    addAnswer,
    completeAssessment,
    resetAssessment,
    showCrisisModal,
    hideCrisisModal,
    checkForRedFlags,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// Custom hook to use the context
export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

// Export specific hooks for common operations
export function useCrisisModal() {
  const { state, showCrisisModal, hideCrisisModal } = useApp();
  return {
    isVisible: state.crisisModalVisible,
    triggeredBy: state.crisisTriggeredBy,
    detectedFlags: state.detectedFlags,
    show: showCrisisModal,
    hide: hideCrisisModal,
  };
}

export function useAssessment() {
  const { 
    state, 
    startAssessment, 
    addAnswer, 
    completeAssessment, 
    resetAssessment,
    checkForRedFlags,
  } = useApp();
  
  return {
    currentAssessment: state.currentAssessment,
    history: state.assessmentHistory,
    start: startAssessment,
    addAnswer,
    complete: completeAssessment,
    reset: resetAssessment,
    checkForRedFlags,
  };
}

