/**
 * Education Hub Screen
 * 
 * Educational content about:
 * - Mental health service types
 * - System navigation (MHCP, Medicare)
 * - Self-help techniques
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { Card } from '@/components/ui/card';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { EducationCategory } from '@/types';

interface EducationItem {
  id: string;
  title: string;
  summary: string;
  category: EducationCategory;
  readTime: number;
  icon: string;
}

const EDUCATION_CONTENT: EducationItem[] = [
  // Service Types
  {
    id: 'service-types-overview',
    title: 'Understanding Mental Health Professionals',
    summary: "Learn the difference between GPs, psychologists, psychiatrists, and counsellors.",
    category: 'service_types',
    readTime: 4,
    icon: 'people',
  },
  {
    id: 'psychologist-vs-psychiatrist',
    title: 'Psychologist vs Psychiatrist',
    summary: 'When should you see a psychologist, and when might you need a psychiatrist?',
    category: 'service_types',
    readTime: 3,
    icon: 'git-compare',
  },
  {
    id: 'what-is-headspace',
    title: 'What is Headspace?',
    summary: 'Free mental health services for young people aged 12-25.',
    category: 'service_types',
    readTime: 2,
    icon: 'happy',
  },
  
  // System Navigation
  {
    id: 'mental-health-care-plan',
    title: 'Getting a Mental Health Care Plan',
    summary: 'Step-by-step guide to accessing Medicare-subsidised psychology sessions.',
    category: 'system_navigation',
    readTime: 5,
    icon: 'document-text',
  },
  {
    id: 'first-gp-appointment',
    title: 'Your First GP Appointment',
    summary: 'What to expect and how to prepare for talking to your doctor about mental health.',
    category: 'system_navigation',
    readTime: 4,
    icon: 'medical',
  },
  {
    id: 'telehealth-options',
    title: 'Telehealth: Getting Help From Home',
    summary: 'How to access mental health support through video and phone appointments.',
    category: 'system_navigation',
    readTime: 3,
    icon: 'videocam',
  },
  
  // Finances
  {
    id: 'medicare-rebates',
    title: 'Understanding Medicare Rebates',
    summary: 'How much does psychology cost, and what does Medicare cover?',
    category: 'finances',
    readTime: 4,
    icon: 'card',
  },
  {
    id: 'bulk-billing',
    title: 'Finding Bulk Billing Services',
    summary: "Options for mental health support when you can't afford gap fees.",
    category: 'finances',
    readTime: 3,
    icon: 'cash',
  },
  {
    id: 'private-health',
    title: 'Private Health Insurance & Mental Health',
    summary: 'What does private health insurance cover for mental health treatment?',
    category: 'finances',
    readTime: 4,
    icon: 'shield-checkmark',
  },
  
  // Self-Help
  {
    id: 'grounding-techniques',
    title: '5-4-3-2-1 Grounding Technique',
    summary: 'A simple technique to help manage anxiety and panic attacks.',
    category: 'self_help',
    readTime: 2,
    icon: 'leaf',
  },
  {
    id: 'breathing-exercises',
    title: 'Breathing Exercises for Anxiety',
    summary: 'Learn box breathing and other techniques to calm your nervous system.',
    category: 'self_help',
    readTime: 3,
    icon: 'fitness',
  },
  {
    id: 'sleep-hygiene',
    title: 'Better Sleep for Better Mental Health',
    summary: 'Simple changes to improve your sleep and reduce anxiety.',
    category: 'self_help',
    readTime: 4,
    icon: 'moon',
  },
  {
    id: 'cbt-basics',
    title: 'Introduction to CBT',
    summary: 'Understanding Cognitive Behavioral Therapy and how it works.',
    category: 'self_help',
    readTime: 5,
    icon: 'bulb',
  },
];

const CATEGORY_CONFIG: Record<EducationCategory, { label: string; color: string; lightColor: string }> = {
  service_types: { label: 'Service Types', color: '#2D7D7D', lightColor: '#E6F2F2' },
  system_navigation: { label: 'System Navigation', color: '#9333EA', lightColor: '#F3E8FF' },
  finances: { label: 'Finances', color: '#EA580C', lightColor: '#FFF7ED' },
  self_help: { label: 'Self-Help', color: '#16A34A', lightColor: '#DCFCE7' },
  understanding_conditions: { label: 'Conditions', color: '#2563EB', lightColor: '#EFF6FF' },
};

export default function LearnScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const handleArticlePress = (articleId: string) => {
    router.push({ pathname: '/education/[id]', params: { id: articleId } });
  };

  const groupedContent = EDUCATION_CONTENT.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<EducationCategory, EducationItem[]>);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Learn
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Understand mental health services and learn self-help techniques
          </Text>
        </View>

        {/* Featured Article */}
        <Card 
          style={styles.featuredCard} 
          variant="elevated"
          onPress={() => handleArticlePress('mental-health-care-plan')}
        >
          <View style={styles.featuredContent}>
            <View style={[styles.featuredBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.featuredBadgeText}>Popular</Text>
            </View>
            <View style={[styles.featuredIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="document-text" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.featuredTitle, { color: colors.text }]}>
              Getting a Mental Health Care Plan
            </Text>
            <Text style={[styles.featuredSummary, { color: colors.textSecondary }]}>
              Your complete guide to accessing Medicare-subsidised psychology sessions through your GP.
            </Text>
            <View style={styles.featuredMeta}>
              <Ionicons name="time-outline" size={14} color={colors.textMuted} />
              <Text style={[styles.featuredMetaText, { color: colors.textMuted }]}>
                5 min read
              </Text>
            </View>
          </View>
        </Card>

        {/* Categories */}
        {Object.entries(groupedContent).map(([category, items]) => {
          const config = CATEGORY_CONFIG[category as EducationCategory];
          return (
            <View key={category} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <View style={[styles.categoryDot, { backgroundColor: config.color }]} />
                <Text style={[styles.categoryTitle, { color: colors.text }]}>
                  {config.label}
                </Text>
              </View>
              
              <View style={styles.articlesList}>
                {items.map(item => (
                  <Pressable
                    key={item.id}
                    style={[styles.articleItem, { borderColor: colors.border }]}
                    onPress={() => handleArticlePress(item.id)}
                  >
                    <View style={[styles.articleIcon, { backgroundColor: config.lightColor }]}>
                      <Ionicons 
                        name={item.icon as any} 
                        size={20} 
                        color={config.color} 
                      />
                    </View>
                    <View style={styles.articleContent}>
                      <Text style={[styles.articleTitle, { color: colors.text }]} numberOfLines={1}>
                        {item.title}
                      </Text>
                      <Text style={[styles.articleSummary, { color: colors.textSecondary }]} numberOfLines={2}>
                        {item.summary}
                      </Text>
                    </View>
                    <View style={styles.articleMeta}>
                      <Text style={[styles.articleReadTime, { color: colors.textMuted }]}>
                        {item.readTime} min
                      </Text>
                      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                    </View>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}
      </ScrollView>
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
  featuredCard: {
    marginBottom: Spacing['2xl'],
    overflow: 'hidden',
  },
  featuredContent: {
    padding: Spacing.lg,
  },
  featuredBadge: {
    position: 'absolute',
    top: Spacing.base,
    right: Spacing.base,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
  },
  featuredBadgeText: {
    color: '#FFFFFF',
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  featuredIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  featuredTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    marginBottom: Spacing.sm,
  },
  featuredSummary: {
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
    marginBottom: Spacing.base,
  },
  featuredMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  featuredMetaText: {
    fontSize: Typography.sizes.sm,
  },
  categorySection: {
    marginBottom: Spacing.xl,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.base,
    gap: Spacing.sm,
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoryTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  articlesList: {
    gap: Spacing.sm,
  },
  articleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    gap: Spacing.base,
  },
  articleIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  articleContent: {
    flex: 1,
  },
  articleTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    marginBottom: 2,
  },
  articleSummary: {
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.normal,
  },
  articleMeta: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  articleReadTime: {
    fontSize: Typography.sizes.xs,
  },
});

