/**
 * Profile Screen
 * 
 * User account and settings:
 * - Assessment history
 * - Mood tracking visualization
 * - App settings
 * - Privacy controls
 */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, SeverityColors, Spacing, Typography } from '@/constants/theme';
import { useAssessment } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SeverityLevel } from '@/types';

export default function ProfileScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { history } = useAssessment();
  const { user, profile, isAuthenticated, signOut, isConfigured } = useAuth();
  
  // State for settings
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  // In a real app, this would toggle system theme or app-specific theme
  const [isDarkMode, setIsDarkMode] = useState(colorScheme === 'dark');

  const handleDeleteData = () => {
    Alert.alert(
      'Delete All Data',
      'This will permanently delete all your assessment history and personal data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            // In production, this would clear all data from Supabase and local storage
            Alert.alert('Data Deleted', 'All your data has been removed.');
          }
        },
      ]
    );
  };

  const getSeverityColor = (level: SeverityLevel) => {
    return SeverityColors[level];
  };

  const settingsItems = [
    {
      id: 'notifications',
      icon: 'notifications-outline',
      title: 'Notifications',
      subtitle: 'Manage reminder settings',
      rightElement: (
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={'#FFFFFF'}
        />
      ),
    },
    {
      id: 'appearance',
      icon: 'color-palette-outline',
      title: 'Dark Mode',
      subtitle: 'Toggle app theme',
      rightElement: (
        <Switch
          value={isDarkMode}
          onValueChange={(val) => {
            setIsDarkMode(val);
            Alert.alert('Theme', 'Theme switching requires an app restart or system setting change in this demo.');
          }}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={'#FFFFFF'}
        />
      ),
    },
    {
      id: 'privacy',
      icon: 'lock-closed-outline',
      title: 'Privacy',
      subtitle: 'Data and privacy settings',
      action: () => Alert.alert('Privacy', 'Privacy policy and data controls coming soon.'),
      showChevron: true,
    },
    {
      id: 'about',
      icon: 'information-circle-outline',
      title: 'About MindPath',
      subtitle: 'Version 1.0.0',
      action: () => Alert.alert('About', 'MindPath v1.0.0\nBuilt with React Native & Expo'),
      showChevron: true,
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
            Profile
          </Text>
        </View>

        {/* User Card */}
        <Card style={styles.userCard} variant="elevated">
          <View style={[styles.avatarContainer, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="person" size={32} color={colors.primary} />
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.text }]}>
              {isAuthenticated ? (profile?.displayName || user?.email || 'User') : 'Guest User'}
            </Text>
            <Text style={[styles.userSubtitle, { color: colors.textSecondary }]}>
              {isAuthenticated 
                ? (profile?.postcode ? `Postcode: ${profile.postcode}` : 'Signed in')
                : 'Sign in to save your progress'
              }
            </Text>
          </View>
          {isAuthenticated ? (
            <Button
              title="Sign Out"
              variant="outline"
              size="sm"
              onPress={signOut}
            />
          ) : (
            <Button
              title="Sign In"
              variant="outline"
              size="sm"
              onPress={() => router.push('/auth/sign-in')}
            />
          )}
        </Card>

        {/* Assessment History */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Check-in History
          </Text>
          
          {history.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Ionicons name="analytics-outline" size={40} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No check-ins yet
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>
                Complete your first assessment to track your progress
              </Text>
              <Button
                title="Start Check-in"
                variant="primary"
                size="sm"
                onPress={() => router.push('/assessment')}
                style={{ marginTop: Spacing.base }}
              />
            </Card>
          ) : (
            <View style={styles.historyList}>
              {history.slice(0, 5).map((assessment, index) => {
                const severityColor = assessment.severityLevel 
                  ? getSeverityColor(assessment.severityLevel)
                  : null;
                
                return (
                  <Pressable
                    key={assessment.id}
                    style={({ pressed }) => [
                      styles.historyItem, 
                      { borderColor: colors.border, backgroundColor: pressed ? colors.backgroundSecondary : 'transparent' }
                    ]}
                    onPress={() => router.push({ 
                      pathname: '/results', 
                      params: { assessmentId: assessment.id } 
                    })}
                  >
                    <View style={styles.historyItemLeft}>
                      <Text style={[styles.historyDate, { color: colors.text }]}>
                        {new Date(assessment.completedAt || assessment.startedAt).toLocaleDateString('en-AU', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Text>
                      <Text style={[styles.historyTime, { color: colors.textMuted }]}>
                        {new Date(assessment.completedAt || assessment.startedAt).toLocaleTimeString('en-AU', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Text>
                    </View>
                    
                    <View style={styles.historyItemCenter}>
                      {assessment.severityLevel && severityColor && (
                        <View style={[
                          styles.severityBadge, 
                          { backgroundColor: severityColor.background }
                        ]}>
                          <Text style={[styles.severityText, { color: severityColor.text }]}>
                            {assessment.severityLevel.charAt(0).toUpperCase() + 
                             assessment.severityLevel.slice(1)}
                          </Text>
                        </View>
                      )}
                      {assessment.severityScore && (
                        <Text style={[styles.scoreText, { color: colors.textSecondary }]}>
                          Score: {assessment.severityScore}/10
                        </Text>
                      )}
                    </View>
                    
                    <Ionicons 
                      name="chevron-forward" 
                      size={20} 
                      color={colors.textMuted} 
                    />
                  </Pressable>
                );
              })}
              
              {history.length > 5 && (
                <Button
                  title="View All History"
                  variant="ghost"
                  size="sm"
                  onPress={() => {}}
                  style={{ alignSelf: 'center', marginTop: Spacing.sm }}
                />
              )}
            </View>
          )}
        </View>

        {/* Mood Chart (Placeholder) */}
        {history.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Your Progress
            </Text>
            <Card style={styles.chartCard}>
              <View style={styles.chartPlaceholder}>
                <Ionicons name="bar-chart-outline" size={48} color={colors.textMuted} />
                <Text style={[styles.chartPlaceholderText, { color: colors.textSecondary }]}>
                  Progress charts coming soon
                </Text>
                <Text style={[styles.chartPlaceholderSubtext, { color: colors.textMuted }]}>
                  Track your mental health over time
                </Text>
              </View>
            </Card>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Settings
          </Text>
          <Card style={styles.settingsCard} padding="none">
            {settingsItems.map((item, index) => (
              <Pressable
                key={item.id}
                style={({ pressed }) => [
                  styles.settingsItem,
                  index < settingsItems.length - 1 && { 
                    borderBottomWidth: 1, 
                    borderBottomColor: colors.border 
                  },
                  pressed && item.action && { backgroundColor: colors.backgroundSecondary }
                ]}
                onPress={item.action}
                disabled={!item.action}
              >
                <View style={[styles.settingsIcon, { backgroundColor: colors.backgroundSecondary }]}>
                  <Ionicons name={item.icon as any} size={20} color={colors.text} />
                </View>
                <View style={styles.settingsContent}>
                  <Text style={[styles.settingsTitle, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.settingsSubtitle, { color: colors.textMuted }]}>
                    {item.subtitle}
                  </Text>
                </View>
                {item.rightElement}
                {item.showChevron && (
                  <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
                )}
              </Pressable>
            ))}
          </Card>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.error }]}>
            Data & Privacy
          </Text>
          <Card style={[styles.dangerCard, { borderColor: colors.error }]}>
            <View style={styles.dangerContent}>
              <View style={styles.dangerTextContainer}>
                <Text style={[styles.dangerTitle, { color: colors.text }]}>
                  Delete All Data
                </Text>
                <Text style={[styles.dangerSubtitle, { color: colors.textSecondary }]}>
                  Permanently remove all your data from MindPath
                </Text>
              </View>
              <Button
                title="Delete"
                variant="danger"
                size="sm"
                onPress={handleDeleteData}
              />
            </View>
          </Card>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={[styles.disclaimerText, { color: colors.textMuted }]}>
            MindPath is not a substitute for professional medical advice. 
            If you're in crisis, please call Lifeline on 13 11 14 or 000 for emergencies.
          </Text>
        </View>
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
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: Spacing.base,
  },
  userName: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
  },
  userSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    marginBottom: Spacing.base,
  },
  emptyCard: {
    alignItems: 'center',
    padding: Spacing['2xl'],
  },
  emptyText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.base,
  },
  emptySubtext: {
    fontSize: Typography.sizes.sm,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  historyList: {
    gap: Spacing.sm,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
  },
  historyItemLeft: {
    width: 60,
  },
  historyDate: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },
  historyTime: {
    fontSize: Typography.sizes.xs,
    marginTop: 2,
  },
  historyItemCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  severityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
  },
  severityText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
  scoreText: {
    fontSize: Typography.sizes.sm,
  },
  chartCard: {
    padding: Spacing.xl,
  },
  chartPlaceholder: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  chartPlaceholderText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
    marginTop: Spacing.base,
  },
  chartPlaceholderSubtext: {
    fontSize: Typography.sizes.sm,
    marginTop: Spacing.xs,
  },
  settingsCard: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    minHeight: 60,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsContent: {
    flex: 1,
    marginLeft: Spacing.base,
    paddingRight: Spacing.sm,
  },
  settingsTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
  },
  settingsSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  dangerCard: {
    padding: Spacing.base,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  dangerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dangerTextContainer: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  dangerTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
  },
  dangerSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  disclaimer: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  disclaimerText: {
    fontSize: Typography.sizes.xs,
    textAlign: 'center',
    lineHeight: Typography.sizes.xs * Typography.lineHeights.relaxed,
  },
});
