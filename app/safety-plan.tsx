/**
 * Safety Plan Screen
 * 
 * Build and edit personal safety plan with:
 * - Warning signs
 * - Coping strategies
 * - People to contact
 * - Professional contacts
 * - Environment safety
 */

import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert,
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
import { Card } from '@/components/ui/card';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { useCrisisModal } from '@/context/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SafetyContact, SafetyPlan } from '@/types';
import { CRISIS_CONTACTS } from '@/utils/red-flag-detector';

const STORAGE_KEY = '@mindpath_safety_plan';

interface SafetySection {
  id: keyof Pick<SafetyPlan, 'warningSigns' | 'copingStrategies' | 'reasonsToLive' | 'distractions' | 'safeEnvironment'>;
  title: string;
  description: string;
  icon: string;
  placeholder: string;
  color: string;
}

const SECTIONS: SafetySection[] = [
  {
    id: 'warningSigns',
    title: 'My Warning Signs',
    description: 'What thoughts, feelings, or situations tell me a crisis might be coming?',
    icon: 'alert-circle',
    placeholder: 'e.g., Withdrawing from friends, not sleeping, negative thoughts...',
    color: '#EA580C',
  },
  {
    id: 'copingStrategies',
    title: 'Coping Strategies',
    description: 'What can I do to help myself feel better?',
    icon: 'sparkles',
    placeholder: 'e.g., Go for a walk, listen to music, take a shower...',
    color: '#2D7D7D',
  },
  {
    id: 'reasonsToLive',
    title: 'Reasons to Keep Going',
    description: 'What matters most to me? What gives me hope?',
    icon: 'heart',
    placeholder: 'e.g., My family, my pet, future goals...',
    color: '#DC3545',
  },
  {
    id: 'distractions',
    title: 'Distractions',
    description: 'Safe places or activities that can take my mind off things',
    icon: 'game-controller',
    placeholder: 'e.g., Watch a movie, call a friend, go to a café...',
    color: '#9333EA',
  },
  {
    id: 'safeEnvironment',
    title: 'Making My Environment Safer',
    description: 'Steps I can take to remove access to means of self-harm',
    icon: 'shield',
    placeholder: 'e.g., Give medications to someone I trust, remove sharp objects...',
    color: '#16A34A',
  },
];

export default function SafetyPlanScreen() {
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
  
  const [safetyPlan, setSafetyPlan] = useState<SafetyPlan>({
    id: 'default',
    createdAt: new Date(),
    updatedAt: new Date(),
    warningSigns: [],
    copingStrategies: [],
    reasonsToLive: [],
    distractions: [],
    peopleToCall: [],
    professionals: [],
    safeEnvironment: [],
    emergencyContacts: [],
  });
  
  const [expandedSection, setExpandedSection] = useState<string | null>('warningSigns');
  const [newItemText, setNewItemText] = useState<Record<string, string>>({});
  const [newContact, setNewContact] = useState<{ name: string; phone: string }>({ name: '', phone: '' });
  const [showContactForm, setShowContactForm] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadSafetyPlan();
  }, []);

  const loadSafetyPlan = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSafetyPlan({
          ...parsed,
          createdAt: new Date(parsed.createdAt),
          updatedAt: new Date(parsed.updatedAt),
        });
      }
    } catch (error) {
      console.error('Error loading safety plan:', error);
    }
  };

  const saveSafetyPlan = async (plan: SafetyPlan) => {
    try {
      const toSave = {
        ...plan,
        updatedAt: new Date(),
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      setSafetyPlan(toSave);
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving safety plan:', error);
      Alert.alert('Error', 'Failed to save your safety plan. Please try again.');
    }
  };

  const addItem = (sectionId: keyof Pick<SafetyPlan, 'warningSigns' | 'copingStrategies' | 'reasonsToLive' | 'distractions' | 'safeEnvironment'>) => {
    const text = newItemText[sectionId]?.trim();
    if (!text) return;
    
    const updatedPlan = {
      ...safetyPlan,
      [sectionId]: [...safetyPlan[sectionId], text],
    };
    setSafetyPlan(updatedPlan);
    setNewItemText({ ...newItemText, [sectionId]: '' });
    setHasChanges(true);
  };

  const removeItem = (sectionId: keyof Pick<SafetyPlan, 'warningSigns' | 'copingStrategies' | 'reasonsToLive' | 'distractions' | 'safeEnvironment'>, index: number) => {
    const updatedPlan = {
      ...safetyPlan,
      [sectionId]: safetyPlan[sectionId].filter((_, i) => i !== index),
    };
    setSafetyPlan(updatedPlan);
    setHasChanges(true);
  };

  const addContact = () => {
    if (!newContact.name.trim()) return;
    
    const contact: SafetyContact = {
      name: newContact.name.trim(),
      phone: newContact.phone.trim() || undefined,
    };
    
    const updatedPlan = {
      ...safetyPlan,
      peopleToCall: [...safetyPlan.peopleToCall, contact],
    };
    setSafetyPlan(updatedPlan);
    setNewContact({ name: '', phone: '' });
    setShowContactForm(false);
    setHasChanges(true);
  };

  const removeContact = (index: number) => {
    const updatedPlan = {
      ...safetyPlan,
      peopleToCall: safetyPlan.peopleToCall.filter((_, i) => i !== index),
    };
    setSafetyPlan(updatedPlan);
    setHasChanges(true);
  };

  const handleSave = () => {
    saveSafetyPlan(safetyPlan);
    Alert.alert('Saved', 'Your safety plan has been saved.');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            My Safety Plan
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            A personal plan to help you stay safe during difficult times
          </Text>
        </View>

        {/* Crisis Button */}
        <Pressable 
          style={[styles.crisisButton, { backgroundColor: colors.errorLight }]}
          onPress={() => showCrisisModal('manual')}
        >
          <Ionicons name="call" size={24} color={colors.error} />
          <View style={styles.crisisButtonText}>
            <Text style={[styles.crisisButtonTitle, { color: colors.error }]}>
              Need help right now?
            </Text>
            <Text style={[styles.crisisButtonSubtitle, { color: colors.text }]}>
              Tap here for crisis support
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.error} />
        </Pressable>

        {/* Sections */}
        {SECTIONS.map((section) => (
          <Card key={section.id} style={styles.sectionCard}>
            <Pressable 
              style={styles.sectionHeader}
              onPress={() => setExpandedSection(
                expandedSection === section.id ? null : section.id
              )}
            >
              <View style={[styles.sectionIcon, { backgroundColor: `${section.color}20` }]}>
                <Ionicons name={section.icon as any} size={20} color={section.color} />
              </View>
              <View style={styles.sectionTitleContainer}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {section.title}
                </Text>
                <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                  {safetyPlan[section.id].length} items
                </Text>
              </View>
              <Ionicons 
                name={expandedSection === section.id ? 'chevron-up' : 'chevron-down'} 
                size={20} 
                color={colors.textMuted} 
              />
            </Pressable>
            
            {expandedSection === section.id && (
              <View style={styles.sectionContent}>
                <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
                  {section.description}
                </Text>
                
                {/* Items list */}
                {safetyPlan[section.id].map((item, index) => (
                  <View key={index} style={[styles.item, { borderColor: colors.border }]}>
                    <Text style={[styles.itemText, { color: colors.text }]}>{item}</Text>
                    <Pressable onPress={() => removeItem(section.id, index)}>
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </Pressable>
                  </View>
                ))}
                
                {/* Add new item */}
                <View style={[styles.addItemContainer, { borderColor: colors.border }]}>
                  <TextInput
                    style={[styles.addItemInput, { color: colors.text }]}
                    placeholder={section.placeholder}
                    placeholderTextColor={colors.textMuted}
                    value={newItemText[section.id] || ''}
                    onChangeText={(text) => setNewItemText({ ...newItemText, [section.id]: text })}
                    onSubmitEditing={() => addItem(section.id)}
                  />
                  <Pressable 
                    onPress={() => addItem(section.id)}
                    style={[styles.addButton, { backgroundColor: colors.primary }]}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            )}
          </Card>
        ))}

        {/* People to Call */}
        <Card style={styles.sectionCard}>
          <Pressable 
            style={styles.sectionHeader}
            onPress={() => setExpandedSection(
              expandedSection === 'contacts' ? null : 'contacts'
            )}
          >
            <View style={[styles.sectionIcon, { backgroundColor: '#3B82F620' }]}>
              <Ionicons name="people" size={20} color="#3B82F6" />
            </View>
            <View style={styles.sectionTitleContainer}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                People I Can Call
              </Text>
              <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                {safetyPlan.peopleToCall.length} contacts
              </Text>
            </View>
            <Ionicons 
              name={expandedSection === 'contacts' ? 'chevron-up' : 'chevron-down'} 
              size={20} 
              color={colors.textMuted} 
            />
          </Pressable>
          
          {expandedSection === 'contacts' && (
            <View style={styles.sectionContent}>
              <Text style={[styles.sectionDescription, { color: colors.textSecondary }]}>
                Friends, family, or others you can reach out to when you need support
              </Text>
              
              {/* Contacts list */}
              {safetyPlan.peopleToCall.map((contact, index) => (
                <View key={index} style={[styles.contactItem, { borderColor: colors.border }]}>
                  <View style={styles.contactInfo}>
                    <Text style={[styles.contactName, { color: colors.text }]}>
                      {contact.name}
                    </Text>
                    {contact.phone && (
                      <Text style={[styles.contactPhone, { color: colors.textMuted }]}>
                        {contact.phone}
                      </Text>
                    )}
                  </View>
                  <Pressable onPress={() => removeContact(index)}>
                    <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                  </Pressable>
                </View>
              ))}
              
              {/* Add contact form */}
              {showContactForm ? (
                <View style={styles.contactForm}>
                  <TextInput
                    style={[styles.contactInput, { borderColor: colors.border, color: colors.text }]}
                    placeholder="Name"
                    placeholderTextColor={colors.textMuted}
                    value={newContact.name}
                    onChangeText={(text) => setNewContact({ ...newContact, name: text })}
                  />
                  <TextInput
                    style={[styles.contactInput, { borderColor: colors.border, color: colors.text }]}
                    placeholder="Phone (optional)"
                    placeholderTextColor={colors.textMuted}
                    value={newContact.phone}
                    onChangeText={(text) => setNewContact({ ...newContact, phone: text })}
                    keyboardType="phone-pad"
                  />
                  <View style={styles.contactFormButtons}>
                    <Button
                      title="Cancel"
                      variant="ghost"
                      size="sm"
                      onPress={() => {
                        setShowContactForm(false);
                        setNewContact({ name: '', phone: '' });
                      }}
                    />
                    <Button
                      title="Add Contact"
                      size="sm"
                      onPress={addContact}
                    />
                  </View>
                </View>
              ) : (
                <Button
                  title="Add a Contact"
                  variant="outline"
                  size="sm"
                  onPress={() => setShowContactForm(true)}
                  icon={<Ionicons name="person-add" size={16} color={colors.primary} />}
                  style={{ marginTop: Spacing.sm }}
                />
              )}
            </View>
          )}
        </Card>

        {/* Emergency Contacts (Static) */}
        <Card style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: '#DC354520' }]}>
              <Ionicons name="warning" size={20} color="#DC3545" />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Emergency Contacts
            </Text>
          </View>
          
          <View style={styles.emergencyList}>
            <View style={[styles.emergencyItem, { borderColor: colors.border }]}>
              <Text style={[styles.emergencyName, { color: colors.text }]}>
                {CRISIS_CONTACTS.emergency.name}
              </Text>
              <Text style={[styles.emergencyPhone, { color: colors.primary }]}>
                {CRISIS_CONTACTS.emergency.phone}
              </Text>
            </View>
            <View style={[styles.emergencyItem, { borderColor: colors.border }]}>
              <Text style={[styles.emergencyName, { color: colors.text }]}>
                {CRISIS_CONTACTS.lifeline.name}
              </Text>
              <Text style={[styles.emergencyPhone, { color: colors.primary }]}>
                {CRISIS_CONTACTS.lifeline.phone}
              </Text>
            </View>
            <View style={[styles.emergencyItem, { borderColor: colors.border }]}>
              <Text style={[styles.emergencyName, { color: colors.text }]}>
                {CRISIS_CONTACTS.suicideCallback.name}
              </Text>
              <Text style={[styles.emergencyPhone, { color: colors.primary }]}>
                {CRISIS_CONTACTS.suicideCallback.phone}
              </Text>
            </View>
          </View>
        </Card>

        {/* Save Button */}
        {hasChanges && (
          <Button
            title="Save Safety Plan"
            onPress={handleSave}
            fullWidth
            size="lg"
            style={{ marginTop: Spacing.lg }}
          />
        )}

        {/* Last Updated */}
        <Text style={[styles.lastUpdated, { color: colors.textMuted }]}>
          Last updated: {safetyPlan.updatedAt.toLocaleDateString('en-AU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </Text>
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
  crisisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    gap: Spacing.base,
  },
  crisisButtonText: {
    flex: 1,
  },
  crisisButtonTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
  },
  crisisButtonSubtitle: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  sectionCard: {
    marginBottom: Spacing.base,
    padding: 0,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
    gap: Spacing.base,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
  },
  sectionCount: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  sectionContent: {
    padding: Spacing.base,
    paddingTop: 0,
  },
  sectionDescription: {
    fontSize: Typography.sizes.sm,
    marginBottom: Spacing.base,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  itemText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    marginRight: Spacing.sm,
  },
  addItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  addItemInput: {
    flex: 1,
    padding: Spacing.base,
    fontSize: Typography.sizes.sm,
  },
  addButton: {
    padding: Spacing.base,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  contactPhone: {
    fontSize: Typography.sizes.sm,
    marginTop: 2,
  },
  contactForm: {
    gap: Spacing.sm,
  },
  contactInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    fontSize: Typography.sizes.sm,
  },
  contactFormButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  emergencyList: {
    padding: Spacing.base,
    paddingTop: 0,
    gap: Spacing.sm,
  },
  emergencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
  },
  emergencyName: {
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.medium,
  },
  emergencyPhone: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
  },
  lastUpdated: {
    fontSize: Typography.sizes.xs,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});

