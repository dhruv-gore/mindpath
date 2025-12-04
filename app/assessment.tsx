/**
 * Assessment Screen
 * 
 * Adaptive questionnaire flow with:
 * - Progress tracking
 * - Red flag detection
 * - Smooth transitions between questions
 */

import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CrisisModal } from '@/components/crisis-modal';
import { Button } from '@/components/ui/button';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useAssessment, useCrisisModal } from '@/context/AppContext';
import { getQuestionById, getQuestionFlow } from '@/data/questions';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Answer } from '@/types';

export default function AssessmentScreen() {
  const isFocused = useIsFocused();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { currentAssessment, addAnswer, complete, reset, checkForRedFlags } = useAssessment();
  const { 
    show: showCrisisModal,
    hide: hideCrisisModal,
    isVisible: isCrisisModalVisible,
    triggeredBy: crisisTriggeredBy,
    detectedFlags: crisisDetectedFlags,
  } = useCrisisModal();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [questionFlow, setQuestionFlow] = useState<string[]>(getQuestionFlow());
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [textInput, setTextInput] = useState('');
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const currentQuestionId = questionFlow[currentQuestionIndex];
  const currentQuestion = getQuestionById(currentQuestionId);
  const progress = ((currentQuestionIndex + 1) / questionFlow.length) * 100;

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      animateTransition(() => {
        setCurrentQuestionIndex(currentQuestionIndex - 1);
        setSelectedOptions([]);
        setTextInput('');
      });
    } else {
      handleExit();
    }
  };

  const handleExit = () => {
    reset();
    router.back();
  };

  const animateTransition = (callback: () => void) => {
    setIsTransitioning(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -20,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      callback();
      slideAnim.setValue(20);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsTransitioning(false);
      });
    });
  };

  const handleOptionSelect = (optionValue: string) => {
    if (!currentQuestion) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (currentQuestion.type === 'multi_select') {
      setSelectedOptions(prev => 
        prev.includes(optionValue)
          ? prev.filter(v => v !== optionValue)
          : [...prev, optionValue]
      );
    } else {
      setSelectedOptions([optionValue]);
      
      // Auto-advance for single-select questions after a brief delay
      setTimeout(() => {
        handleNext([optionValue]);
      }, 300);
    }
  };

  const handleNext = (answers?: string[]) => {
    if (!currentQuestion) return;
    
    const answerValue = answers || selectedOptions;
    
    // Create answer object
    const answer: Answer = {
      questionId: currentQuestion.id,
      value: currentQuestion.type === 'multi_select' 
        ? answerValue 
        : currentQuestion.type === 'text' 
          ? textInput 
          : answerValue[0],
      timestamp: new Date(),
      domain: currentQuestion.domain,
    };
    
    // Check for red flags in text input
    if (currentQuestion.type === 'text' && textInput) {
      const redFlagResult = checkForRedFlags(textInput, currentQuestion.id);
      if (redFlagResult.shouldTriggerCrisisModal) {
        // Don't prevent progression, but the crisis modal will show
        addAnswer(answer);
        return;
      }
    }
    
    // Add the answer
    addAnswer(answer);
    
    // Update question flow based on first question's answer
    if (currentQuestionIndex === 0 && answerValue[0]) {
      const newFlow = getQuestionFlow(answerValue[0]);
      setQuestionFlow(newFlow);
    }
    
    // Check if this was the last question
    if (currentQuestionIndex >= questionFlow.length - 1) {
      complete();
      router.replace('/results');
      return;
    }
    
    // Move to next question
    animateTransition(() => {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOptions([]);
      setTextInput('');
    });
  };

  const canProceed = () => {
    if (!currentQuestion) return false;
    
    switch (currentQuestion.type) {
      case 'text':
        return true; // Text input is optional
      case 'multi_select':
        return selectedOptions.length > 0;
      default:
        return selectedOptions.length > 0;
    }
  };

  if (!currentQuestion) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: colors.text }]}>
            Something went wrong. Please try again.
          </Text>
          <Button title="Go Back" onPress={handleExit} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: colors.primary,
                    width: `${progress}%` 
                  }
                ]} 
              />
            </View>
            <Text style={[styles.progressText, { color: colors.textMuted }]}>
              {currentQuestionIndex + 1} of {questionFlow.length}
            </Text>
          </View>
          <Pressable onPress={handleExit} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>

        {/* Question */}
        <ScrollView 
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View 
            style={[
              styles.questionContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              }
            ]}
          >
            <Text style={[styles.questionText, { color: colors.text }]}>
              {currentQuestion.text}
            </Text>

            {/* Options */}
            {currentQuestion.type !== 'text' && currentQuestion.options && (
              <View style={styles.optionsContainer}>
                {currentQuestion.options.map((option) => {
                  const isSelected = selectedOptions.includes(option.value as string);
                  return (
                    <Pressable
                      key={option.id}
                      style={[
                        styles.optionButton,
                        { 
                          backgroundColor: isSelected ? colors.primaryLight : colors.card,
                          borderColor: isSelected ? colors.primary : colors.border,
                        }
                      ]}
                      onPress={() => handleOptionSelect(option.value as string)}
                      disabled={isTransitioning}
                    >
                      <View style={styles.optionContent}>
                        {currentQuestion.type === 'multi_select' && (
                          <View style={[
                            styles.checkbox,
                            { borderColor: isSelected ? colors.primary : colors.border },
                            isSelected && { backgroundColor: colors.primary }
                          ]}>
                            {isSelected && (
                              <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                            )}
                          </View>
                        )}
                        <Text style={[
                          styles.optionText,
                          { color: isSelected ? colors.primary : colors.text }
                        ]}>
                          {option.text}
                        </Text>
                      </View>
                      {currentQuestion.type !== 'multi_select' && (
                        <View style={[
                          styles.radioOuter,
                          { borderColor: isSelected ? colors.primary : colors.border }
                        ]}>
                          {isSelected && (
                            <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
                          )}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Text Input */}
            {currentQuestion.type === 'text' && (
              <View style={styles.textInputContainer}>
                <TextInput
                  style={[
                    styles.textInput,
                    { 
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      color: colors.text,
                    }
                  ]}
                  placeholder="Type your response here (optional)..."
                  placeholderTextColor={colors.textMuted}
                  value={textInput}
                  onChangeText={setTextInput}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
                <Text style={[styles.textInputHint, { color: colors.textMuted }]}>
                  This is optional. You can skip if you prefer.
                </Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          {(currentQuestion.type === 'multi_select' || currentQuestion.type === 'text') && (
            <Button
              title={currentQuestionIndex >= questionFlow.length - 1 ? 'Complete' : 'Continue'}
              onPress={() => handleNext()}
              fullWidth
              size="lg"
              disabled={currentQuestion.type === 'multi_select' && !canProceed()}
            />
          )}
          
          {/* Safety reminder for safety questions */}
          {currentQuestion.domain === 'safety' && (
            <Pressable 
              style={styles.safetyReminder}
              onPress={() => showCrisisModal('manual')}
            >
              <Ionicons name="heart" size={16} color={colors.error} />
              <Text style={[styles.safetyText, { color: colors.textSecondary }]}>
                Need to talk to someone now? <Text style={{ color: colors.error, fontWeight: '600' }}>Tap here</Text>
              </Text>
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      {/* Crisis Modal */}
      {isFocused && (
        <CrisisModal
          visible={isCrisisModalVisible}
          onClose={hideCrisisModal}
          triggeredBy={crisisTriggeredBy}
          detectedFlags={crisisDetectedFlags}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
  },
  backButton: {
    padding: Spacing.sm,
    marginRight: Spacing.sm,
  },
  progressContainer: {
    flex: 1,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: Typography.sizes.xs,
    marginTop: Spacing.xs,
  },
  closeButton: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.xl,
    paddingTop: Spacing.lg,
  },
  questionContainer: {
    flex: 1,
  },
  questionText: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    lineHeight: Typography.sizes.xl * Typography.lineHeights.relaxed,
    marginBottom: Spacing['2xl'],
  },
  optionsContainer: {
    gap: Spacing.base,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 2,
  },
  optionContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  optionText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    flex: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  textInputContainer: {
    gap: Spacing.sm,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    fontSize: Typography.sizes.base,
    minHeight: 150,
  },
  textInputHint: {
    fontSize: Typography.sizes.sm,
  },
  footer: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    gap: Spacing.base,
  },
  safetyReminder: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  safetyText: {
    fontSize: Typography.sizes.sm,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  errorText: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
  },
});

