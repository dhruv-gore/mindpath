/**
 * Home Screen
 * 
 * Aesthetic: "Soft Geometric" - warm, grounding, with bold personality
 */

import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

import { CrisisModal } from '@/components/crisis-modal';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useAssessment, useCrisisModal } from '@/context/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const isFocused = useIsFocused();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { 
    show: showCrisisModal,
    hide: hideCrisisModal,
    isVisible: isCrisisModalVisible,
    triggeredBy: crisisTriggeredBy,
    detectedFlags: crisisDetectedFlags,
  } = useCrisisModal();
  const { history, start: startAssessment } = useAssessment();

  const handleSOSPress = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showCrisisModal('manual');
  };

  const handleStartAssessment = () => {
    startAssessment();
    router.push('/assessment');
  };

  const lastAssessment = history[0];
  const timeOfDay = new Date().getHours();
  const greeting = timeOfDay < 12 ? 'Good morning' : timeOfDay < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with organic shape */}
        <Animated.View 
          entering={FadeInDown.duration(600).delay(100)}
          style={styles.header}
        >
          <View style={styles.greetingRow}>
            <View>
              <Text style={[styles.greeting, { color: colors.textMuted }]}>
                {greeting}
              </Text>
              <Text style={[styles.title, { color: colors.text }]}>
                How are you{'\n'}feeling today?
              </Text>
            </View>
            {/* Decorative element */}
            <View style={[styles.decorativeCircle, { backgroundColor: colors.primaryLight }]}>
              <View style={[styles.decorativeInner, { backgroundColor: colors.primary }]} />
            </View>
          </View>
        </Animated.View>

        {/* SOS Button - Distinctive floating design */}
        <Animated.View entering={FadeInUp.duration(500).delay(200)}>
          <Pressable
            style={({ pressed }) => [
              styles.sosButton,
              pressed && styles.sosButtonPressed,
            ]}
            onPress={handleSOSPress}
            accessibilityLabel="I need help now"
            accessibilityRole="button"
          >
            <LinearGradient
              colors={[colors.crisis, '#E07A5F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.sosGradient}
            >
              <View style={styles.sosContent}>
                <View style={styles.sosIconContainer}>
                  <Ionicons name="heart" size={28} color="#FFFFFF" />
                </View>
                <View style={styles.sosTextContainer}>
                  <Text style={styles.sosTitle}>I Need Help Now</Text>
                  <Text style={styles.sosSubtitle}>Crisis support • 24/7</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.7)" />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Check-in Options */}
        <Animated.View 
          entering={FadeInUp.duration(500).delay(300)}
          style={styles.section}
        >
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            CHECK IN
          </Text>
          
          {/* Chat Option - Featured */}
          <Pressable
            style={({ pressed }) => [
              styles.chatCard,
              { backgroundColor: colors.card },
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={() => router.push('/chat-assessment')}
          >
            <LinearGradient
              colors={['#9D8EC7', '#7B6BA8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.chatIconGradient}
            >
              <Ionicons name="chatbubble-ellipses" size={26} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.chatTextContainer}>
              <Text style={[styles.chatTitle, { color: colors.text }]}>
                Talk freely
              </Text>
              <Text style={[styles.chatDescription, { color: colors.textSecondary }]}>
                Have a natural conversation with AI
              </Text>
            </View>
            <View style={[styles.chatArrow, { backgroundColor: colors.backgroundSecondary }]}>
              <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
            </View>
          </Pressable>

          {/* Survey Option */}
          <Pressable
            style={({ pressed }) => [
              styles.surveyCard,
              { 
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.border,
              },
              pressed && { transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleStartAssessment}
          >
            <View style={[styles.surveyIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="clipboard-outline" size={22} color={colors.primary} />
            </View>
            <Text style={[styles.surveyText, { color: colors.text }]}>
              Guided questions
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        </Animated.View>

        {/* Quick Tools - Geometric grid */}
        <Animated.View 
          entering={FadeInUp.duration(500).delay(400)}
          style={styles.section}
        >
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            QUICK TOOLS
          </Text>
          
          <View style={styles.toolsGrid}>
            <Pressable 
              style={({ pressed }) => [
                styles.toolCard,
                { backgroundColor: colors.card },
                pressed && styles.toolCardPressed,
              ]}
              onPress={() => router.push('/resources')}
            >
              <View style={[styles.toolIconBg, { backgroundColor: '#E3F0E9' }]}>
                <Ionicons name="location" size={22} color="#5B9A7D" />
              </View>
              <Text style={[styles.toolLabel, { color: colors.text }]}>
                Find help
              </Text>
            </Pressable>

            <Pressable 
              style={({ pressed }) => [
                styles.toolCard,
                { backgroundColor: colors.card },
                pressed && styles.toolCardPressed,
              ]}
              onPress={() => router.push('/safety-plan')}
            >
              <View style={[styles.toolIconBg, { backgroundColor: '#FBF3EA' }]}>
                <Ionicons name="shield-checkmark" size={22} color="#D4A574" />
              </View>
              <Text style={[styles.toolLabel, { color: colors.text }]}>
                Safety plan
              </Text>
            </Pressable>

            <Pressable 
              style={({ pressed }) => [
                styles.toolCard,
                { backgroundColor: colors.card },
                pressed && styles.toolCardPressed,
              ]}
              onPress={() => router.push('/tools')}
            >
              <View style={[styles.toolIconBg, { backgroundColor: '#F0E8F5' }]}>
                <Ionicons name="leaf" size={22} color="#9D8EC7" />
              </View>
              <Text style={[styles.toolLabel, { color: colors.text }]}>
                Breathing
              </Text>
            </Pressable>

            <Pressable 
              style={({ pressed }) => [
                styles.toolCard,
                { backgroundColor: colors.card },
                pressed && styles.toolCardPressed,
              ]}
              onPress={() => router.push('/learn')}
            >
              <View style={[styles.toolIconBg, { backgroundColor: '#E8F0EC' }]}>
                <Ionicons name="book" size={22} color="#3D6B59" />
              </View>
              <Text style={[styles.toolLabel, { color: colors.text }]}>
                Learn
              </Text>
            </Pressable>
          </View>
        </Animated.View>

        {/* Last Check-in */}
        {lastAssessment && (
          <Animated.View 
            entering={FadeInUp.duration(500).delay(500)}
            style={styles.section}
          >
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              RECENT
            </Text>
            
            <Pressable
              style={({ pressed }) => [
                styles.historyCard,
                { 
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
                pressed && { opacity: 0.8 },
              ]}
              onPress={() => router.push({ pathname: '/results', params: { assessmentId: lastAssessment.id } })}
            >
              <View style={styles.historyHeader}>
                <View>
                  <Text style={[styles.historyDate, { color: colors.text }]}>
                    {new Date(lastAssessment.completedAt || lastAssessment.startedAt).toLocaleDateString('en-AU', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}
                  </Text>
                  {lastAssessment.severityLevel && (
                    <Text style={[styles.historySeverity, { color: colors.textSecondary }]}>
                      {lastAssessment.severityLevel.charAt(0).toUpperCase() + lastAssessment.severityLevel.slice(1)} • Score {lastAssessment.severityScore}/10
                    </Text>
                  )}
                </View>
                <View style={[styles.historyArrow, { backgroundColor: colors.backgroundSecondary }]}>
                  <Ionicons name="arrow-forward" size={16} color={colors.textMuted} />
                </View>
              </View>
            </Pressable>
          </Animated.View>
        )}

        {/* Footer disclaimer */}
        <Animated.View 
          entering={FadeInUp.duration(500).delay(600)}
          style={styles.footer}
        >
          <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
            MindPath is not a substitute for professional care.{'\n'}
            In crisis, tap the red button or call <Text style={{ fontWeight: '600' }}>000</Text>
          </Text>
        </Animated.View>
      </ScrollView>

      {/* Crisis Modal - Only render if screen is focused to prevent background duplicates */}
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
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['4xl'],
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 0 : Spacing.xl,
    marginBottom: Spacing['2xl'],
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    letterSpacing: Typography.tracking.wide,
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    lineHeight: Typography.sizes['3xl'] * Typography.lineHeights.tight,
    letterSpacing: Typography.tracking.tight,
  },
  decorativeCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorativeInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  // SOS Button
  sosButton: {
    marginBottom: Spacing['2xl'],
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
    ...Shadows.lg,
  },
  sosButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  sosGradient: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  sosContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sosIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosTextContainer: {
    flex: 1,
    marginLeft: Spacing.base,
  },
  sosTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: '#FFFFFF',
  },
  sosSubtitle: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  // Sections
  section: {
    marginBottom: Spacing['2xl'],
  },
  sectionLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
    letterSpacing: Typography.tracking.wider,
    marginBottom: Spacing.base,
  },
  // Chat Card
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.sm,
    ...Shadows.md,
  },
  chatIconGradient: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatTextContainer: {
    flex: 1,
    marginLeft: Spacing.base,
  },
  chatTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
  },
  chatDescription: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  chatArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Survey Card
  surveyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  surveyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  surveyText: {
    flex: 1,
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    marginLeft: Spacing.sm,
  },
  // Tools Grid
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  toolCard: {
    width: '48%',
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    ...Shadows.sm,
  },
  toolCardPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
  toolIconBg: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  toolLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  // History Card
  historyCard: {
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
  },
  historySeverity: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  historyArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Footer
  footer: {
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.base,
  },
  disclaimer: {
    fontSize: Typography.sizes.xs,
    textAlign: 'center',
    lineHeight: Typography.sizes.xs * Typography.lineHeights.relaxed,
  },
});
