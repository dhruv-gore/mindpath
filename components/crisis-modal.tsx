/**
 * Crisis Modal Component
 * 
 * Full-screen safety modal that appears when:
 * - User presses "I need help now" button
 * - Red flag keywords are detected
 * - Safety assessment indicates immediate risk
 * 
 * Features high contrast, large touch targets, and one-tap dialing
 */

import { BorderRadius, Spacing, Typography } from '@/constants/theme';
import { RiskFlag } from '@/types';
import { CRISIS_CONTACTS, getCrisisMessage } from '@/utils/red-flag-detector';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

interface CrisisModalProps {
  visible: boolean;
  onClose: () => void;
  triggeredBy?: 'manual' | 'keyword' | 'assessment';
  detectedFlags?: RiskFlag[];
}

export function CrisisModal({
  visible,
  onClose,
  triggeredBy = 'manual',
  detectedFlags = [],
}: CrisisModalProps) {
  const insets = useSafeAreaInsets();
  const [currentAddress, setCurrentAddress] = useState<string>('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    if (visible) {
      // Strong haptic feedback to alert user
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      // Try to get location for emergency services
      getCurrentLocation();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const [address] = await Location.reverseGeocodeAsync({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        
        if (address) {
          const formattedAddress = [
            address.streetNumber,
            address.street,
            address.city,
            address.region,
            address.postalCode,
          ].filter(Boolean).join(', ');
          setCurrentAddress(formattedAddress);
        }
      }
    } catch (error) {
      console.log('Could not get location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleCall = (phone: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const phoneNumber = phone.replace(/\s/g, '');
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const getMessage = () => {
    if (detectedFlags.length > 0) {
      return getCrisisMessage(detectedFlags);
    }
    return "You're not alone. Support is available right now. Please reach out to one of these services.";
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Close button - less prominent but accessible */}
        <Pressable 
          style={[
            styles.closeButton,
            { top: insets.top + Spacing.base }
          ]} 
          onPress={onClose}
          accessibilityLabel="Close crisis support modal"
          accessibilityRole="button"
        >
          <Ionicons name="close" size={32} color="#FFFFFF" />
        </Pressable>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="heart" size={48} color="#FFFFFF" />
            </View>
            <Text style={styles.title}>You Matter</Text>
            <Text style={styles.subtitle}>Help is Available</Text>
          </View>

          {/* Message */}
          <View style={styles.messageContainer}>
            <Text style={styles.message}>{getMessage()}</Text>
          </View>

          {/* Emergency Contacts */}
          <View style={styles.contactsContainer}>
            {/* Emergency - Triple Zero */}
            <Pressable
              style={styles.emergencyButton}
              onPress={() => handleCall(CRISIS_CONTACTS.emergency.phone)}
              accessibilityLabel={`Call ${CRISIS_CONTACTS.emergency.name}`}
              accessibilityHint="Calls emergency services"
              accessibilityRole="button"
            >
              <View style={styles.buttonIconContainer}>
                <Ionicons name="warning" size={32} color="#DC3545" />
              </View>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.emergencyButtonTitle}>
                  {CRISIS_CONTACTS.emergency.phone}
                </Text>
                <Text style={styles.emergencyButtonSubtitle}>
                  {CRISIS_CONTACTS.emergency.name}
                </Text>
              </View>
              <View style={styles.buttonActionContainer}>
                <Ionicons name="call" size={28} color="#DC3545" />
              </View>
            </Pressable>

            {/* Lifeline */}
            <Pressable
              style={styles.crisisButton}
              onPress={() => handleCall(CRISIS_CONTACTS.lifeline.phone)}
              accessibilityLabel={`Call ${CRISIS_CONTACTS.lifeline.name}`}
              accessibilityHint="Calls Lifeline crisis support"
              accessibilityRole="button"
            >
              <View style={styles.buttonIconContainer}>
                <Ionicons name="call" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.crisisButtonTitle}>
                  {CRISIS_CONTACTS.lifeline.phone}
                </Text>
                <Text style={styles.crisisButtonSubtitle}>
                  {CRISIS_CONTACTS.lifeline.name}
                </Text>
              </View>
              <View style={styles.buttonActionContainer}>
                <View style={styles.availabilityBadge}>
                  <Text style={styles.availabilityText}>24/7</Text>
                </View>
              </View>
            </Pressable>

            {/* Suicide Call Back Service */}
            <Pressable
              style={styles.crisisButton}
              onPress={() => handleCall(CRISIS_CONTACTS.suicideCallback.phone)}
              accessibilityLabel={`Call ${CRISIS_CONTACTS.suicideCallback.name}`}
              accessibilityRole="button"
            >
              <View style={styles.buttonIconContainer}>
                <Ionicons name="call" size={28} color="#FFFFFF" />
              </View>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.crisisButtonTitle}>
                  {CRISIS_CONTACTS.suicideCallback.phone}
                </Text>
                <Text style={styles.crisisButtonSubtitle}>
                  {CRISIS_CONTACTS.suicideCallback.name}
                </Text>
              </View>
              <View style={styles.buttonActionContainer}>
                <View style={styles.availabilityBadge}>
                  <Text style={styles.availabilityText}>24/7</Text>
                </View>
              </View>
            </Pressable>

            {/* Beyond Blue */}
            <Pressable
              style={styles.secondaryButton}
              onPress={() => handleCall(CRISIS_CONTACTS.beyondBlue.phone)}
              accessibilityLabel={`Call ${CRISIS_CONTACTS.beyondBlue.name}`}
              accessibilityRole="button"
            >
              <View style={styles.buttonIconContainer}>
                <Ionicons name="call-outline" size={24} color="#FFFFFF" />
              </View>
              <View style={styles.buttonTextContainer}>
                <Text style={styles.secondaryButtonTitle}>
                  {CRISIS_CONTACTS.beyondBlue.phone}
                </Text>
                <Text style={styles.secondaryButtonSubtitle}>
                  {CRISIS_CONTACTS.beyondBlue.name}
                </Text>
              </View>
              <View style={styles.buttonActionContainer}>
                <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.5)" />
              </View>
            </Pressable>
          </View>

          {/* Current Location */}
          {currentAddress && (
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={20} color="#FFFFFF" />
              <View style={styles.locationTextContainer}>
                <Text style={styles.locationLabel}>Your location (to tell dispatcher):</Text>
                <Text style={styles.locationAddress}>{currentAddress}</Text>
              </View>
            </View>
          )}

          {isLoadingLocation && (
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={20} color="#FFFFFF" />
              <Text style={styles.locationLabel}>Getting your location...</Text>
            </View>
          )}

          {/* Safety Message */}
          <View style={styles.safetyMessage}>
            <Text style={styles.safetyText}>
              These services are confidential and free. The people on the other end want to help you.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#B02A37', // Darker red for better contrast
    zIndex: 9999, // Ensure it appears above everything
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.xl,
    paddingTop: Spacing['2xl'],
  },
  closeButton: {
    position: 'absolute',
    right: Spacing.base,
    padding: Spacing.sm,
    zIndex: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing['2xl'],
    marginTop: Spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.base,
  },
  title: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: Typography.weights.bold,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: Typography.sizes.lg,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: Spacing.xs,
  },
  messageContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing['2xl'],
  },
  message: {
    fontSize: Typography.sizes.md,
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: Typography.sizes.md * Typography.lineHeights.relaxed,
  },
  contactsContainer: {
    gap: Spacing.base,
    marginBottom: Spacing.xl,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    minHeight: 80,
    gap: Spacing.base,
  },
  crisisButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    minHeight: 72,
    gap: Spacing.base,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    minHeight: 64,
    gap: Spacing.base,
  },
  buttonIconContainer: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonActionContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 50,
  },
  emergencyButtonTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: Typography.weights.bold,
    color: '#B02A37',
  },
  emergencyButtonSubtitle: {
    fontSize: Typography.sizes.sm,
    color: '#666666',
    marginTop: 2,
  },
  crisisButtonTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.bold,
    color: '#FFFFFF',
  },
  crisisButtonSubtitle: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  secondaryButtonTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: '#FFFFFF',
  },
  secondaryButtonSubtitle: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  availabilityBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.base,
    overflow: 'hidden',
  },
  availabilityText: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.bold,
    color: '#FFFFFF',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BorderRadius.md,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationLabel: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  locationAddress: {
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold,
    color: '#FFFFFF',
    marginTop: 4,
  },
  safetyMessage: {
    marginTop: 'auto',
    paddingTop: Spacing.lg,
  },
  safetyText: {
    fontSize: Typography.sizes.sm,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    lineHeight: Typography.sizes.sm * Typography.lineHeights.relaxed,
  },
});

