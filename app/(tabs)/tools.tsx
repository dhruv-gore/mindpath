/**
 * Tools Screen
 * 
 * Self-help and coping tools:
 * - Grounding exercises
 * - Breathing techniques
 * - Safety plan access
 * - Mood tracking
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Modal,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  lightColor: string;
  action: () => void;
}

// Breathing Exercise Modal Component
function BreathingExerciseModal({ 
  visible, 
  onClose 
}: { 
  visible: boolean; 
  onClose: () => void;
}) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [phase, setPhase] = useState<'inhale' | 'hold' | 'exhale' | 'rest'>('inhale');
  const [isActive, setIsActive] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const startBreathing = () => {
    setIsActive(true);
    setCycleCount(0);
    runBreathingCycle();
  };

  const runBreathingCycle = () => {
    // Inhale - 4 seconds
    setPhase('inhale');
    scale.value = withTiming(1.5, { duration: 4000, easing: Easing.inOut(Easing.ease) });
    
    setTimeout(() => {
      // Hold - 4 seconds
      setPhase('hold');
    }, 4000);
    
    setTimeout(() => {
      // Exhale - 4 seconds
      setPhase('exhale');
      scale.value = withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.ease) });
    }, 8000);
    
    setTimeout(() => {
      // Rest - 4 seconds
      setPhase('rest');
      setCycleCount(prev => prev + 1);
    }, 12000);
    
    setTimeout(() => {
      if (cycleCount < 3) {
        runBreathingCycle();
      } else {
        setIsActive(false);
      }
    }, 16000);
  };

  const stopBreathing = () => {
    setIsActive(false);
    scale.value = withTiming(1, { duration: 500 });
    setPhase('inhale');
  };

  const phaseInstructions = {
    inhale: 'Breathe In',
    hold: 'Hold',
    exhale: 'Breathe Out',
    rest: 'Rest',
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Box Breathing</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.breathingContent}>
          <Text style={[styles.breathingDescription, { color: colors.textSecondary }]}>
            Box breathing helps calm your nervous system. Follow the circle as it expands and contracts.
          </Text>

          <View style={styles.breathingCircleContainer}>
            <Animated.View 
              style={[
                styles.breathingCircle, 
                { backgroundColor: colors.primaryLight },
                animatedStyle
              ]} 
            >
              <View style={[styles.breathingCircleInner, { backgroundColor: colors.primary }]}>
                <Text style={styles.phaseText}>{phaseInstructions[phase]}</Text>
                {isActive && (
                  <Text style={styles.cycleText}>Cycle {cycleCount + 1}/4</Text>
                )}
              </View>
            </Animated.View>
          </View>

          <View style={styles.breathingInstructions}>
            <View style={styles.instructionRow}>
              <View style={[styles.instructionDot, phase === 'inhale' && styles.instructionDotActive]} />
              <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                4 seconds - Inhale
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <View style={[styles.instructionDot, phase === 'hold' && styles.instructionDotActive]} />
              <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                4 seconds - Hold
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <View style={[styles.instructionDot, phase === 'exhale' && styles.instructionDotActive]} />
              <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                4 seconds - Exhale
              </Text>
            </View>
            <View style={styles.instructionRow}>
              <View style={[styles.instructionDot, phase === 'rest' && styles.instructionDotActive]} />
              <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                4 seconds - Rest
              </Text>
            </View>
          </View>

          <View style={styles.breathingActions}>
            {!isActive ? (
              <Button
                title="Start Breathing Exercise"
                onPress={startBreathing}
                size="lg"
                fullWidth
              />
            ) : (
              <Button
                title="Stop"
                variant="outline"
                onPress={stopBreathing}
                size="lg"
                fullWidth
              />
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

// Grounding Exercise Modal Component
function GroundingExerciseModal({ 
  visible, 
  onClose 
}: { 
  visible: boolean; 
  onClose: () => void;
}) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps = [
    { count: 5, sense: 'SEE', instruction: 'Name 5 things you can see around you', icon: 'eye' },
    { count: 4, sense: 'TOUCH', instruction: 'Name 4 things you can touch or feel', icon: 'hand-left' },
    { count: 3, sense: 'HEAR', instruction: 'Name 3 things you can hear', icon: 'ear' },
    { count: 2, sense: 'SMELL', instruction: 'Name 2 things you can smell', icon: 'flower' },
    { count: 1, sense: 'TASTE', instruction: 'Name 1 thing you can taste', icon: 'restaurant' },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(0);
      onClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = steps[currentStep];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={styles.modalHeader}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>5-4-3-2-1 Grounding</Text>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.groundingContent}>
          <View style={styles.progressContainer}>
            {steps.map((_, index) => (
              <View 
                key={index}
                style={[
                  styles.progressDot,
                  { backgroundColor: index <= currentStep ? colors.primary : colors.border }
                ]}
              />
            ))}
          </View>

          <View style={[styles.groundingCard, { backgroundColor: colors.card }]}>
            <View style={[styles.groundingIconContainer, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name={step.icon as any} size={48} color={colors.primary} />
            </View>
            <Text style={[styles.groundingCount, { color: colors.primary }]}>{step.count}</Text>
            <Text style={[styles.groundingSense, { color: colors.text }]}>{step.sense}</Text>
            <Text style={[styles.groundingInstruction, { color: colors.textSecondary }]}>
              {step.instruction}
            </Text>
          </View>

          <Text style={[styles.groundingHint, { color: colors.textMuted }]}>
            Take your time. There's no rush.
          </Text>

          <View style={styles.groundingActions}>
            {currentStep > 0 && (
              <Button
                title="Back"
                variant="ghost"
                onPress={handleBack}
                size="lg"
              />
            )}
            <Button
              title={currentStep === steps.length - 1 ? 'Finish' : 'Next'}
              onPress={handleNext}
              size="lg"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export default function ToolsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [showBreathing, setShowBreathing] = useState(false);
  const [showGrounding, setShowGrounding] = useState(false);

  const tools: Tool[] = [
    {
      id: 'breathing',
      title: 'Box Breathing',
      description: 'Calm your nervous system with this 4-4-4-4 breathing technique',
      icon: 'fitness',
      color: '#2D7D7D',
      lightColor: '#E6F2F2',
      action: () => setShowBreathing(true),
    },
    {
      id: 'grounding',
      title: '5-4-3-2-1 Grounding',
      description: 'Use your senses to bring yourself back to the present moment',
      icon: 'leaf',
      color: '#16A34A',
      lightColor: '#DCFCE7',
      action: () => setShowGrounding(true),
    },
    {
      id: 'safety-plan',
      title: 'My Safety Plan',
      description: 'View and edit your personal safety plan',
      icon: 'shield-checkmark',
      color: '#EA580C',
      lightColor: '#FFF7ED',
      action: () => router.push('/safety-plan'),
    },
    {
      id: 'journal',
      title: 'Quick Journal',
      description: 'Write down your thoughts (coming soon)',
      icon: 'create',
      color: '#9333EA',
      lightColor: '#F3E8FF',
      action: () => {},
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            My Tools
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Quick access to coping strategies and self-help exercises
          </Text>
        </View>

        {/* Tools Grid */}
        <View style={styles.toolsGrid}>
          {tools.map(tool => (
            <Card
              key={tool.id}
              style={styles.toolCard}
              variant="elevated"
              onPress={tool.action}
            >
              <View style={[styles.toolIcon, { backgroundColor: tool.lightColor }]}>
                <Ionicons name={tool.icon as any} size={28} color={tool.color} />
              </View>
              <Text style={[styles.toolTitle, { color: colors.text }]}>
                {tool.title}
              </Text>
              <Text style={[styles.toolDescription, { color: colors.textSecondary }]}>
                {tool.description}
              </Text>
            </Card>
          ))}
        </View>

        {/* Emergency Resources */}
        <Card style={[styles.emergencyCard, { backgroundColor: colors.errorLight }]}>
          <View style={styles.emergencyContent}>
            <Ionicons name="call" size={24} color={colors.error} />
            <View style={styles.emergencyText}>
              <Text style={[styles.emergencyTitle, { color: colors.error }]}>
                Need immediate help?
              </Text>
              <Text style={[styles.emergencySubtitle, { color: colors.text }]}>
                Lifeline: 13 11 14 (24/7)
              </Text>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Modals */}
      <BreathingExerciseModal
        visible={showBreathing}
        onClose={() => setShowBreathing(false)}
      />
      <GroundingExerciseModal
        visible={showGrounding}
        onClose={() => setShowGrounding(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    marginBottom: Spacing.xl,
    marginTop: Spacing.md,
  },
  title: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
  },
  subtitle: {
    fontSize: Typography.sizes.base,
    marginTop: Spacing.xs,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.base,
    marginBottom: Spacing.xl,
  },
  toolCard: {
    width: '47%',
    padding: Spacing.base,
  },
  toolIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  toolTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.xs,
  },
  toolDescription: {
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.normal,
  },
  emergencyCard: {
    padding: Spacing.base,
  },
  emergencyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  emergencySubtitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    marginTop: 2,
  },
  // Modal styles
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  // Breathing exercise styles
  breathingContent: {
    flex: 1,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  breathingDescription: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    marginBottom: Spacing['2xl'],
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  breathingCircleContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  breathingCircle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingCircleInner: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phaseText: {
    color: '#FFFFFF',
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
  },
  cycleText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  breathingInstructions: {
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  instructionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
  },
  instructionDotActive: {
    backgroundColor: '#2D7D7D',
  },
  instructionText: {
    fontSize: Typography.sizes.sm,
  },
  breathingActions: {
    width: '100%',
  },
  // Grounding exercise styles
  groundingContent: {
    flex: 1,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing['2xl'],
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  groundingCard: {
    width: '100%',
    padding: Spacing['2xl'],
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  groundingIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  groundingCount: {
    fontSize: Typography.sizes['4xl'],
    fontWeight: Typography.weights.bold,
  },
  groundingSense: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    marginTop: Spacing.xs,
  },
  groundingInstruction: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    marginTop: Spacing.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  groundingHint: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  groundingActions: {
    flexDirection: 'row',
    width: '100%',
    gap: Spacing.base,
    marginTop: 'auto',
  },
});

