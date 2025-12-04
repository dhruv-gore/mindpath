/**
 * Results Screen
 * 
 * Display assessment results with:
 * - Severity score
 * - Domain breakdown
 * - Personalized recommendations
 * - Resource finder link
 * - PDF export option
 */

import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { CrisisModal } from '@/components/crisis-modal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, SeverityColors, Spacing, Typography } from '@/constants/theme';
import { useAssessment, useCrisisModal } from '@/context/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { generateAndSharePDF } from '@/services/pdf';
import { Recommendation } from '@/types';
import { generateSummaryText, getServiceTierExplanation } from '@/utils/recommendation-engine';

const DOMAIN_LABELS: Record<string, string> = {
  mood: 'Mood',
  anxiety: 'Anxiety',
  sleep: 'Sleep',
  daily_functioning: 'Daily Functioning',
  safety: 'Safety',
  duration: 'Duration',
  social: 'Social',
  physical: 'Physical Health',
};

export default function ResultsScreen() {
  const isFocused = useIsFocused();
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { assessmentId } = useLocalSearchParams<{ assessmentId: string }>();
  const { currentAssessment, history, reset } = useAssessment();
  const { 
    show: showCrisisModal, 
    hide: hideCrisisModal,
    isVisible: isCrisisModalVisible,
    triggeredBy: crisisTriggeredBy,
    detectedFlags: crisisDetectedFlags,
  } = useCrisisModal();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Find the assessment (either current or from history)
  const assessment = assessmentId 
    ? history.find(a => a.id === assessmentId) 
    : currentAssessment;

  if (!assessment || !assessment.completedAt) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.textMuted} />
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            No Results Available
          </Text>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>
            Please complete an assessment first.
          </Text>
          <Button
            title="Start Assessment"
            onPress={() => router.replace('/assessment')}
            style={{ marginTop: Spacing.xl }}
          />
        </View>
      </SafeAreaView>
    );
  }

  const { severityLevel, severityScore, domains, recommendations, riskFlags } = assessment;
  const severityColors = severityLevel ? SeverityColors[severityLevel] : SeverityColors.mild;

  const handleShare = async () => {
    try {
      const summaryText = generateSummaryText({
        totalScore: severityScore || 0,
        maxPossibleScore: 100,
        percentage: (severityScore || 0) * 10,
        severityLevel: severityLevel || 'mild',
        severityScore: severityScore || 0,
        domainScores: domains,
        hasSafetyRisk: riskFlags.length > 0,
      });
      
      await Share.share({
        message: summaryText,
        title: 'MindPath Assessment Summary',
      });
    } catch (error) {
      Alert.alert('Error', 'Unable to share results. Please try again.');
    }
  };

  const handleDownloadPDF = async () => {
    if (!assessment) return;
    
    setIsGeneratingPDF(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    try {
      const result = await generateAndSharePDF(assessment);
      
      if (!result.success) {
        Alert.alert(
          'Error',
          result.error?.message || 'Unable to generate PDF. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Error',
        'Something went wrong while generating the PDF.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handleDone = () => {
    reset();
    router.replace('/(tabs)');
  };

  const handleCrisis = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    showCrisisModal('manual');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleDone} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={colors.text} />
          </Pressable>
        </View>

        {/* Crisis Warning if needed */}
        {severityLevel === 'crisis' && (
          <Pressable 
            style={[styles.crisisWarning, { backgroundColor: colors.errorLight }]}
            onPress={handleCrisis}
          >
            <Ionicons name="alert-circle" size={24} color={colors.error} />
            <View style={styles.crisisWarningText}>
              <Text style={[styles.crisisWarningTitle, { color: colors.error }]}>
                Immediate Support Available
              </Text>
              <Text style={[styles.crisisWarningSubtitle, { color: colors.text }]}>
                Tap here to connect with crisis support
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.error} />
          </Pressable>
        )}

        {/* Score Card */}
        <Card style={[styles.scoreCard, { backgroundColor: severityColors.background }]}>
          <View style={styles.scoreHeader}>
            <Text style={[styles.scoreLabel, { color: severityColors.text }]}>
              Your Results
            </Text>
            <View style={styles.scoreActions}>
              <Pressable onPress={handleShare} style={styles.actionButton}>
                <Ionicons name="share-outline" size={22} color={severityColors.text} />
              </Pressable>
            </View>
          </View>
          
          <View style={styles.scoreContent}>
            <View style={styles.scoreCircle}>
              <Text style={[styles.scoreNumber, { color: severityColors.accent }]}>
                {severityScore}
              </Text>
              <Text style={[styles.scoreOutOf, { color: severityColors.text }]}>/10</Text>
            </View>
            <Text style={[styles.severityText, { color: severityColors.accent }]}>
              {severityLevel?.toUpperCase()}
            </Text>
          </View>
          
          <Text style={[styles.scoreDate, { color: severityColors.text }]}>
            {new Date(assessment.completedAt!).toLocaleDateString('en-AU', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Text>
        </Card>

        {/* Domain Breakdown */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Assessment Breakdown
          </Text>
          
          <Card>
            {domains.filter(d => d.maxScore > 0).map((domain, index) => {
              const percentage = Math.round((domain.score / domain.maxScore) * 100);
              const barColor = 
                percentage <= 25 ? colors.success :
                percentage <= 50 ? colors.warning :
                percentage <= 75 ? '#FD7E14' :
                colors.error;
              
              return (
                <View 
                  key={domain.domain}
                  style={[
                    styles.domainItem,
                    index < domains.filter(d => d.maxScore > 0).length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }
                  ]}
                >
                  <View style={styles.domainHeader}>
                    <Text style={[styles.domainLabel, { color: colors.text }]}>
                      {DOMAIN_LABELS[domain.domain] || domain.domain}
                    </Text>
                    <Text style={[styles.domainScore, { color: colors.textSecondary }]}>
                      {percentage}%
                    </Text>
                  </View>
                  <View style={[styles.domainBar, { backgroundColor: colors.border }]}>
                    <View 
                      style={[
                        styles.domainBarFill, 
                        { 
                          backgroundColor: barColor,
                          width: `${percentage}%` 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={[styles.domainInterpretation, { color: colors.textMuted }]}>
                    {domain.interpretation}
                  </Text>
                </View>
              );
            })}
          </Card>
        </View>

        {/* Recommendations */}
        {recommendations && recommendations.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recommended Next Steps
            </Text>
            
            {recommendations.map((rec, index) => (
              <RecommendationCard 
                key={rec.id} 
                recommendation={rec} 
                colors={colors}
                isPrimary={index === 0}
              />
            ))}
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionsSection}>
          <Button
            title="Find Services Near Me"
            onPress={() => router.push('/resources')}
            fullWidth
            size="lg"
            icon={<Ionicons name="location" size={20} color="#FFFFFF" />}
          />
          
          <Button
            title={isGeneratingPDF ? "Generating..." : "Download Summary (PDF)"}
            variant="outline"
            onPress={handleDownloadPDF}
            fullWidth
            size="lg"
            loading={isGeneratingPDF}
            disabled={isGeneratingPDF}
            icon={!isGeneratingPDF ? <Ionicons name="document-text" size={20} color={colors.primary} /> : undefined}
          />
          
          <Button
            title="Build Safety Plan"
            variant="secondary"
            onPress={() => router.push('/safety-plan')}
            fullWidth
            size="lg"
            icon={<Ionicons name="shield-checkmark" size={20} color={colors.primary} />}
          />
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={18} color={colors.textMuted} />
          <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
            This assessment is for informational purposes only and is not a medical diagnosis. 
            Please consult a qualified healthcare professional for proper evaluation and treatment.
          </Text>
        </View>

        {/* Done Button */}
        <Button
          title="Done"
          variant="ghost"
          onPress={handleDone}
          style={{ marginTop: Spacing.lg }}
        />
      </ScrollView>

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

// Recommendation Card Component
function RecommendationCard({ 
  recommendation, 
  colors,
  isPrimary,
}: { 
  recommendation: Recommendation; 
  colors: typeof Colors.light;
  isPrimary: boolean;
}) {
  const tierExplanation = getServiceTierExplanation(recommendation.tier);
  
  const urgencyColors = {
    routine: { bg: colors.successLight, text: colors.success },
    soon: { bg: colors.warningLight, text: '#856404' },
    urgent: { bg: '#FFE5D0', text: '#A04000' },
    immediate: { bg: colors.errorLight, text: colors.error },
  };
  
  const urgencyStyle = urgencyColors[recommendation.urgency];

  return (
    <Card 
      style={[
        styles.recCard,
        isPrimary && { borderWidth: 2, borderColor: colors.primary }
      ]}
    >
      <View style={styles.recHeader}>
        <View style={[styles.urgencyBadge, { backgroundColor: urgencyStyle.bg }]}>
          <Text style={[styles.urgencyText, { color: urgencyStyle.text }]}>
            {recommendation.urgency.toUpperCase()}
          </Text>
        </View>
      </View>
      
      <Text style={[styles.recTitle, { color: colors.text }]}>
        {recommendation.title}
      </Text>
      
      <Text style={[styles.recDescription, { color: colors.textSecondary }]}>
        {recommendation.description}
      </Text>
      
      <View style={styles.recSteps}>
        {recommendation.actionSteps.map((step) => (
          <View key={step.order} style={styles.stepItem}>
            <View style={[styles.stepNumber, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.stepNumberText, { color: colors.primary }]}>
                {step.order}
              </Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={[styles.stepTitle, { color: colors.text }]}>
                {step.title}
              </Text>
              <Text style={[styles.stepDescription, { color: colors.textMuted }]}>
                {step.description}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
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
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: Spacing.base,
  },
  closeButton: {
    padding: Spacing.xs,
  },
  crisisWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
    gap: Spacing.base,
  },
  crisisWarningText: {
    flex: 1,
  },
  crisisWarningTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
  },
  crisisWarningSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  scoreCard: {
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  scoreHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  scoreActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionButton: {
    padding: Spacing.xs,
  },
  scoreContent: {
    alignItems: 'center',
    marginVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  scoreCircle: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreNumber: {
    fontSize: 72,
    fontWeight: Typography.weights.bold,
  },
  scoreOutOf: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.medium,
  },
  severityText: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginTop: Spacing.sm,
  },
  scoreDate: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.base,
  },
  domainItem: {
    padding: Spacing.base,
  },
  domainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  domainLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  domainScore: {
    fontSize: Typography.sizes.sm,
  },
  domainBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  domainBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  domainInterpretation: {
    fontSize: Typography.sizes.xs,
    marginTop: Spacing.xs,
  },
  recCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  recHeader: {
    marginBottom: Spacing.sm,
  },
  urgencyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
    alignSelf: 'flex-start',
  },
  urgencyText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
  },
  recTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  recDescription: {
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
    marginBottom: Spacing.lg,
  },
  recSteps: {
    gap: Spacing.base,
  },
  stepItem: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.bold,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  stepDescription: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.normal,
  },
  actionsSection: {
    gap: Spacing.base,
    marginBottom: Spacing.lg,
  },
  disclaimer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.base,
  },
  disclaimerText: {
    flex: 1,
    fontSize: Typography.sizes.xs,
    lineHeight: Typography.sizes.xs * Typography.lineHeights.relaxed,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  errorTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.semibold,
    marginTop: Spacing.lg,
  },
  errorText: {
    fontSize: Typography.sizes.base,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});

