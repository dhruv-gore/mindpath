/**
 * Onboarding Screen
 * 
 * Initial onboarding flow for new users:
 * - Welcome
 * - Privacy notice
 * - Optional postcode
 * - Get started
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Dimensions,
  TextInput,
  Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

import { Button } from '@/components/ui/button';
import { useApp } from '@/context/AppContext';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  icon: string;
  title: string;
  description: string;
  color: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'welcome',
    icon: 'heart',
    title: 'Welcome to MindPath',
    description: "Your companion for understanding and navigating mental health support in Australia.",
    color: '#2D7D7D',
  },
  {
    id: 'assess',
    icon: 'chatbubbles',
    title: 'Check In Anytime',
    description: 'Answer a few questions to understand how you\'re feeling and get personalized recommendations.',
    color: '#9333EA',
  },
  {
    id: 'resources',
    icon: 'map',
    title: 'Find Support Near You',
    description: 'Locate GPs, psychologists, and mental health services in your area.',
    color: '#EA580C',
  },
  {
    id: 'safety',
    icon: 'shield-checkmark',
    title: 'Safety First',
    description: 'Crisis support is always just one tap away. We\'re here when you need us most.',
    color: '#DC3545',
  },
];

export default function OnboardingScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { dispatch } = useApp();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [postcode, setPostcode] = useState('');
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const isLastSlide = currentIndex === SLIDES.length - 1;
  const showPrivacyStep = currentIndex === SLIDES.length;
  const showPostcodeStep = currentIndex === SLIDES.length + 1;

  const handleNext = () => {
    if (currentIndex < SLIDES.length + 1) {
      if (currentIndex < SLIDES.length - 1) {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      }
      setCurrentIndex(currentIndex + 1);
    } else {
      // Complete onboarding
      dispatch({ type: 'SET_ONBOARDED', payload: true });
      if (postcode) {
        dispatch({ type: 'SET_POSTCODE', payload: postcode });
      }
      router.replace('/(tabs)');
    }
  };

  const handleSkip = () => {
    dispatch({ type: 'SET_ONBOARDED', payload: true });
    router.replace('/(tabs)');
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => {
    return (
      <View style={styles.slideContainer}>
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
          <Ionicons name={item.icon as any} size={64} color={item.color} />
        </View>
        <Text style={[styles.slideTitle, { color: colors.text }]}>
          {item.title}
        </Text>
        <Text style={[styles.slideDescription, { color: colors.textSecondary }]}>
          {item.description}
        </Text>
      </View>
    );
  };

  // Privacy step
  if (showPrivacyStep) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.stepContainer}>
          <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
            <Ionicons name="lock-closed" size={64} color={colors.primary} />
          </View>
          
          <Text style={[styles.slideTitle, { color: colors.text }]}>
            Your Privacy Matters
          </Text>
          
          <View style={[styles.privacyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.privacyItem}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              <Text style={[styles.privacyText, { color: colors.text }]}>
                Your data stays on your device by default
              </Text>
            </View>
            <View style={styles.privacyItem}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              <Text style={[styles.privacyText, { color: colors.text }]}>
                We never sell your information
              </Text>
            </View>
            <View style={styles.privacyItem}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              <Text style={[styles.privacyText, { color: colors.text }]}>
                You can delete your data anytime
              </Text>
            </View>
            <View style={styles.privacyItem}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              <Text style={[styles.privacyText, { color: colors.text }]}>
                Crisis resources work without an account
              </Text>
            </View>
          </View>

          <Pressable 
            style={styles.checkbox}
            onPress={() => setPrivacyAccepted(!privacyAccepted)}
          >
            <View style={[
              styles.checkboxBox,
              { borderColor: colors.primary },
              privacyAccepted && { backgroundColor: colors.primary }
            ]}>
              {privacyAccepted && (
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              )}
            </View>
            <Text style={[styles.checkboxText, { color: colors.text }]}>
              I understand this is not a substitute for professional medical advice
            </Text>
          </Pressable>

          <View style={styles.buttonContainer}>
            <Button
              title="Continue"
              onPress={handleNext}
              fullWidth
              size="lg"
              disabled={!privacyAccepted}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Postcode step
  if (showPostcodeStep) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.stepContainer}>
          <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}20` }]}>
            <Ionicons name="location" size={64} color={colors.primary} />
          </View>
          
          <Text style={[styles.slideTitle, { color: colors.text }]}>
            Your Location
          </Text>
          
          <Text style={[styles.slideDescription, { color: colors.textSecondary }]}>
            Enter your postcode to find mental health services near you. This is optional.
          </Text>

          <TextInput
            style={[
              styles.postcodeInput,
              { 
                backgroundColor: colors.card,
                borderColor: colors.border,
                color: colors.text,
              }
            ]}
            placeholder="Enter postcode (optional)"
            placeholderTextColor={colors.textMuted}
            value={postcode}
            onChangeText={setPostcode}
            keyboardType="number-pad"
            maxLength={4}
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Get Started"
              onPress={handleNext}
              fullWidth
              size="lg"
            />
            <Button
              title="Skip for now"
              variant="ghost"
              onPress={handleNext}
              fullWidth
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Slides
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Skip button */}
      <View style={styles.header}>
        <Pressable onPress={handleSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.textMuted }]}>Skip</Text>
        </Pressable>
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        contentContainerStyle={styles.slidesContainer}
      />

      {/* Pagination */}
      <View style={styles.pagination}>
        {SLIDES.map((_, index) => (
          <View
            key={index}
            style={[
              styles.paginationDot,
              { 
                backgroundColor: index === currentIndex ? colors.primary : colors.border,
                width: index === currentIndex ? 24 : 8,
              }
            ]}
          />
        ))}
      </View>

      {/* Button */}
      <View style={styles.footer}>
        <Button
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          fullWidth
          size="lg"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: Spacing.lg,
  },
  skipButton: {
    padding: Spacing.sm,
  },
  skipText: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.medium,
  },
  slidesContainer: {
    alignItems: 'center',
  },
  slideContainer: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['2xl'],
  },
  slideTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: Typography.weights.bold,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  slideDescription: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
    paddingHorizontal: Spacing.lg,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.xl,
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    padding: Spacing.xl,
    paddingBottom: Spacing['2xl'],
  },
  stepContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['2xl'],
  },
  privacyCard: {
    width: '100%',
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginVertical: Spacing.xl,
    gap: Spacing.base,
  },
  privacyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.base,
  },
  privacyText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.base,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.base,
  },
  checkboxBox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxText: {
    flex: 1,
    fontSize: Typography.sizes.sm,
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
  postcodeInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    fontSize: Typography.sizes.lg,
    textAlign: 'center',
    marginVertical: Spacing.xl,
  },
  buttonContainer: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: 'auto',
    paddingBottom: Spacing['2xl'],
  },
});

