/**
 * Chat-Based Assessment Screen
 * 
 * Inspired by Vercel v0's iOS app architecture:
 * - Staggered fade-in animations for messages
 * - Word-by-word streaming with smooth transitions
 * - Proper keyboard handling
 */

import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  SharedValue,
  useAnimatedKeyboard,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CrisisModal } from '@/components/crisis-modal';
import { BorderRadius, Colors, Shadows, Spacing, Typography } from '@/constants/theme';
import { useAssessment, useCrisisModal } from '@/context/AppContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import {
  ChatMessage,
  conductChatAssessment,
  finalizeChatAssessment,
} from '@/services/chat-ai';
import { scanForRedFlags } from '@/utils/red-flag-detector';

// Animation constants
const WORD_FADE_DELAY = 20; // Slightly faster for smoother feel
const MESSAGE_STAGGER_DELAY = 80;
const FADE_DURATION = 300;

// Progress phases based on user message count
type ProgressPhase = 'listening' | 'exploring' | 'understanding' | 'ready';

function getProgressPhase(messageCount: number): ProgressPhase {
  if (messageCount === 0) return 'listening';
  if (messageCount <= 2) return 'exploring';
  if (messageCount <= 5) return 'understanding';
  return 'ready';
}

const PHASE_CONFIG: Record<ProgressPhase, { label: string; icon: string }> = {
  listening: { label: 'Getting started', icon: 'ear-outline' },
  exploring: { label: 'Exploring', icon: 'compass-outline' },
  understanding: { label: 'Understanding', icon: 'heart-outline' },
  ready: { label: 'Ready to summarize', icon: 'checkmark-circle-outline' },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ChatAssessmentScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();
  const { 
    show: showCrisisModal, 
    hide: hideCrisisModal,
    isVisible: isCrisisModalVisible,
    triggeredBy: crisisTriggeredBy,
    detectedFlags: crisisDetectedFlags,
  } = useCrisisModal();
  const { start: startAssessment, complete: completeAssessment } = useAssessment();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [canFinish, setCanFinish] = useState(false);
  const [inputHeight, setInputHeight] = useState(44);
  const [showUrgentHelp, setShowUrgentHelp] = useState(false);
  // Queue for user messages sent while AI is streaming
  const messageQueue = useRef<string[]>([]);
  
  // Animated value for flashing help button
  const helpButtonOpacity = useSharedValue(1);
  const helpButtonScale = useSharedValue(1);

  // Progress tracking
  const userMessageCount = messages.filter(m => m.role === 'user').length;
  const progressPhase = getProgressPhase(userMessageCount);
  const progressPercent = Math.min((userMessageCount / 6) * 100, 100);

  const scrollViewRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const animatedMessageIds = useRef<Set<string>>(new Set());

  // Animated keyboard for smooth transitions
  const keyboard = useAnimatedKeyboard();
  
  const composerAnimatedStyle = useAnimatedStyle(() => {
    if (Platform.OS === 'ios') {
      const keyboardHeight = keyboard.height.value;
      const keyboardOffset = Math.max(keyboardHeight - insets.bottom, 0);
      return {
        paddingBottom: keyboardOffset,
      };
    }
    return {
      paddingBottom: 0,
    };
  });
  const blurBottomPadding = Math.max(insets.bottom, Spacing.sm);

  // Start flashing animation when urgent help should be shown
  const startFlashingAnimation = useCallback(() => {
    setShowUrgentHelp(true);
    
    // Pulse animation
    helpButtonOpacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) })
      ),
      -1, // Repeat indefinitely
      true
    );
    
    helpButtonScale.value = withRepeat(
      withSequence(
        withTiming(1.05, { duration: 400, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 400, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    
    // Provide haptic feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }, []);

  // Stop flashing animation
  const stopFlashingAnimation = useCallback(() => {
    helpButtonOpacity.value = withTiming(1, { duration: 200 });
    helpButtonScale.value = withTiming(1, { duration: 200 });
    setShowUrgentHelp(false);
  }, []);

  // Stop flashing animation when modal becomes visible
  useEffect(() => {
    if (isCrisisModalVisible) {
      stopFlashingAnimation();
    }
  }, [isCrisisModalVisible, stopFlashingAnimation]);

  // Hide crisis modal when leaving this screen (on blur, not just unmount)
  useFocusEffect(
    useCallback(() => {
      // Screen focused - nothing to do
      return () => {
        // Screen lost focus - hide modal
        hideCrisisModal();
      };
    }, [hideCrisisModal])
  );

  useEffect(() => {
    startAssessment();
    
    // Initial AI greeting
    const timer = setTimeout(() => {
      addAIMessage(
        "Hi there 👋\n\nI'm here to listen and understand how you're feeling. There's no right or wrong way to share.\n\nWhat's been on your mind lately?"
      );
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  const addAIMessage = useCallback((text: string) => {
    const message: ChatMessage = {
      id: `ai_${Date.now()}`,
      role: 'assistant',
      content: text,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, message]);
  }, []);

  const scrollToEnd = useCallback(() => {
    // Use fewer calls to reduce jank
    requestAnimationFrame(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const processMessageQueue = async () => {
    if (messageQueue.current.length === 0 || isStreaming) return;

    const nextText = messageQueue.current.shift();
    if (nextText) {
      await sendMessage(nextText);
      // Check if there are more messages
      if (messageQueue.current.length > 0) {
        processMessageQueue();
      }
    }
  };

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;

    setInputText('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // If currently streaming, add to queue
    if (isStreaming) {
      messageQueue.current.push(text);
      
      // Optimistically add user message to UI immediately so they see it
      const userMessage: ChatMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, userMessage]);
      scrollToEnd();
      return;
    }

    sendMessage(text);
  };

  const sendMessage = async (text: string) => {
    // Red flag detection
    const redFlagResult = scanForRedFlags(text);
    
    // Trigger flashing if any concerning content is detected (not just crisis-level)
    if (redFlagResult.hasRedFlag) {
      startFlashingAnimation();
    }
    
    // Show crisis modal immediately for severe cases
    if (redFlagResult.shouldTriggerCrisisModal) {
      showCrisisModal('keyword', redFlagResult.flags);
    }

    // Add user message if not already added (via queue logic)
    // We check the last message to avoid duplicates if coming from queue
    setMessages(prev => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg?.role === 'user' && lastMsg.content === text) {
        return prev;
      }
      
      const userMessage: ChatMessage = {
        id: `user_${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date(),
      };
      return [...prev, userMessage];
    });
    
    scrollToEnd();

    // Get AI response
    setIsStreaming(true);
    setStreamingText('');

    try {
      // We need the current messages state, so we use the functional update or a ref
      // Here we reconstruct it for the API call
      const currentMessages = [...messages, {
        id: `user_${Date.now()}`,
        role: 'user' as const,
        content: text,
        timestamp: new Date(),
      }];

      let fullResponse = '';
      let updateCounter = 0;

      // Word-by-word streaming effect
      for await (const word of conductChatAssessment(currentMessages)) {
        fullResponse += word;
        setStreamingText(fullResponse);
        
        // Only scroll every few words to reduce jank
        updateCounter++;
        if (updateCounter % 3 === 0) {
          scrollToEnd();
        }
        
        // Delay between words for typing effect
        await new Promise(resolve => setTimeout(resolve, WORD_FADE_DELAY));
      }

      // Add complete message
      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        role: 'assistant',
        content: fullResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, aiMessage]);
      setStreamingText('');
      scrollToEnd();

      // Enable finish after enough exchanges
      if (currentMessages.filter(m => m.role === 'user').length >= 3) {
        setCanFinish(true);
      }
    } catch (error) {
      console.error('Chat error:', error);
      addAIMessage("I'm here with you. Could you share a bit more?");
    } finally {
      setIsStreaming(false);
      // Process any messages that were queued while streaming
      setTimeout(processMessageQueue, 100);
    }
  };

  const handleFinish = async () => {
    setIsStreaming(true); // Lock UI while finalizing
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      const result = await finalizeChatAssessment(messages);

      completeAssessment();
      router.replace({
        pathname: '/results',
        params: {
          fromChat: 'true',
          severity: result?.severityLevel || 'moderate',
          score: result?.severityScore?.toString() || '5',
        },
      });
    } catch (error) {
      console.error('Error finalizing:', error);
      completeAssessment();
      router.replace('/results');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={[
          styles.header,
          { 
            backgroundColor: colors.background,
            paddingTop: insets.top + Spacing.sm,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.backgroundSecondary },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Safe space</Text>
          <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
        </View>

        {canFinish ? (
          <Pressable
            onPress={handleFinish}
            disabled={isStreaming && !streamingText}
            style={({ pressed }) => [
              styles.finishButton,
              pressed && { transform: [{ scale: 0.95 }] },
            ]}
          >
            <LinearGradient
              colors={colors.gradientPrimary as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.finishGradient}
            >
              {isStreaming && !streamingText ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.finishText}>Done</Text>
              )}
            </LinearGradient>
          </Pressable>
        ) : (
          <View style={{ width: 70 }} />
        )}
      </Animated.View>

      {/* Progress Indicator */}
      <ProgressIndicator
        phase={progressPhase}
        percent={progressPercent}
        colors={colors}
      />

      {/* Main content area with keyboard avoiding */}
      <KeyboardAvoidingView
        enabled={Platform.OS !== 'ios'}
        behavior={Platform.OS === 'ios' ? undefined : 'height'}
        style={styles.content}
        keyboardVerticalOffset={Platform.OS === 'android' ? -Spacing.base : 0}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollToEnd()}
        >
          {messages.map((message, index) => (
            <MessageBubble
              key={message.id}
              message={message}
              index={index}
              colors={colors}
              isNew={!animatedMessageIds.current.has(message.id)}
              onAnimated={() => animatedMessageIds.current.add(message.id)}
            />
          ))}

          {/* Streaming indicator */}
          {streamingText && (
            <StreamingMessage text={streamingText} colors={colors} />
          )}

          {/* Typing indicator - only show when "thinking" but not yet streaming text */}
          {isStreaming && !streamingText && <TypingIndicator colors={colors} />}
        </ScrollView>

        {/* Composer - Now part of flex layout */}
        <Animated.View
          style={[
            styles.composerContainer,
            { backgroundColor: colors.background },
            composerAnimatedStyle,
          ]}
        >
          <BlurView
            intensity={Platform.OS === 'ios' ? 60 : 0}
            tint={colorScheme === 'dark' ? 'dark' : 'light'}
            style={[
              styles.composerBlur,
              { 
                borderTopColor: colors.border,
                paddingBottom: blurBottomPadding,
              },
            ]}
          >
            <View style={[styles.inputRow, { backgroundColor: colors.card }]}>
              <TextInput
                ref={inputRef}
                style={[styles.input, { color: colors.text }]}
                placeholder="Share what's on your mind..."
                placeholderTextColor={colors.textMuted}
                value={inputText}
                onChangeText={setInputText}
                multiline
                maxLength={1000}
                // Always editable now
                editable={true}
                onContentSizeChange={(e) => {
                  setInputHeight(Math.max(44, e.nativeEvent.contentSize.height));
                }}
              />
              <Pressable
                onPress={handleSend}
                disabled={!inputText.trim()}
                style={({ pressed }) => [
                  styles.sendButton,
                  pressed && { transform: [{ scale: 0.9 }] },
                ]}
              >
                <LinearGradient
                  colors={
                    inputText.trim()
                      ? (colors.gradientPrimary as [string, string])
                      : [colors.border, colors.border]
                  }
                  style={styles.sendGradient}
                >
                  <Ionicons
                    name="arrow-up"
                    size={20}
                    color={inputText.trim() ? '#FFFFFF' : colors.textMuted}
                  />
                </LinearGradient>
              </Pressable>
            </View>

            {/* Crisis reminder - flashes when concerning content detected */}
            <CrisisReminderButton
              showUrgentHelp={showUrgentHelp}
              colors={colors}
              opacity={helpButtonOpacity}
              scale={helpButtonScale}
              onPress={() => showCrisisModal('manual')}
            />
          </BlurView>
        </Animated.View>
      </KeyboardAvoidingView>

      {/* Crisis Modal - rendered inside this screen so it appears above the navigation modal */}
      <CrisisModal
        visible={isCrisisModalVisible}
        onClose={hideCrisisModal}
        triggeredBy={crisisTriggeredBy}
        detectedFlags={crisisDetectedFlags}
      />
    </View>
  );
}

// ============================================================================
// Subcomponents
// ============================================================================

interface MessageBubbleProps {
  message: ChatMessage;
  index: number;
  colors: typeof Colors.light;
  isNew: boolean;
  onAnimated: () => void;
}

function MessageBubble({ message, index, colors, isNew, onAnimated }: MessageBubbleProps) {
  const isUser = message.role === 'user';
  // Reduced delay for snappier feel
  const delay = isNew ? Math.min(index * MESSAGE_STAGGER_DELAY, 200) : 0;

  useEffect(() => {
    if (isNew) {
      const timer = setTimeout(onAnimated, FADE_DURATION + delay);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <Animated.View
      entering={isNew ? FadeInUp.duration(FADE_DURATION).delay(delay) : undefined}
      style={[
        styles.messageContainer,
        isUser ? styles.userMessageContainer : styles.aiMessageContainer,
      ]}
    >
      {!isUser && (
        <LinearGradient colors={['#9D8EC7', '#7B6BA8']} style={styles.avatar}>
          <Ionicons name="sparkles" size={14} color="#FFFFFF" />
        </LinearGradient>
      )}
      <View
        style={[
          styles.messageBubble,
          isUser
            ? [styles.userBubble, { backgroundColor: colors.primary }]
            : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.border }],
        ]}
      >
        <Text style={[styles.messageText, { color: isUser ? '#FFFFFF' : colors.text }]}>
          {message.content}
        </Text>
      </View>
    </Animated.View>
  );
}

interface StreamingMessageProps {
  text: string;
  colors: typeof Colors.light;
}

function StreamingMessage({ text, colors }: StreamingMessageProps) {
  return (
    <View style={[styles.messageContainer, styles.aiMessageContainer]}>
      <LinearGradient colors={['#9D8EC7', '#7B6BA8']} style={styles.avatar}>
        <Ionicons name="sparkles" size={14} color="#FFFFFF" />
      </LinearGradient>
      <View
        style={[
          styles.messageBubble,
          styles.aiBubble,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.messageText, { color: colors.text }]}>
          {text}
          <Text style={{ color: colors.primary, opacity: 0.6 }}> ▊</Text>
        </Text>
      </View>
    </View>
  );
}

interface TypingIndicatorProps {
  colors: typeof Colors.light;
}

function TypingIndicator({ colors }: TypingIndicatorProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(150)}
      style={[styles.messageContainer, styles.aiMessageContainer]}
    >
      <LinearGradient colors={['#9D8EC7', '#7B6BA8']} style={styles.avatar}>
        <Ionicons name="sparkles" size={14} color="#FFFFFF" />
      </LinearGradient>
      <View
        style={[
          styles.messageBubble,
          styles.aiBubble,
          styles.typingBubble,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.typingDots}>
          {[0.4, 0.6, 0.8].map((opacity, i) => (
            <View
              key={i}
              style={[styles.typingDot, { backgroundColor: colors.primary, opacity }]}
            />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

interface ProgressIndicatorProps {
  phase: ProgressPhase;
  percent: number;
  colors: typeof Colors.light;
}

// Crisis Reminder Button - extracted to fix touch handling
interface CrisisReminderButtonProps {
  showUrgentHelp: boolean;
  colors: typeof Colors.light;
  opacity: SharedValue<number>;
  scale: SharedValue<number>;
  onPress: () => void;
}

function CrisisReminderButton({ showUrgentHelp, colors, opacity, scale, onPress }: CrisisReminderButtonProps) {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  }, [onPress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.crisisReminder}>
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={handlePress}
          accessibilityLabel="Get urgent crisis support"
          accessibilityRole="button"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={[
            styles.crisisReminderInner,
            showUrgentHelp && styles.crisisReminderUrgent,
            showUrgentHelp && { backgroundColor: colors.crisis + '15' },
          ]}
        >
          <View style={[
            styles.crisisDot,
            { backgroundColor: colors.crisis },
            showUrgentHelp && styles.crisisDotUrgent,
          ]} />
          <Text style={[
            styles.crisisText,
            { color: showUrgentHelp ? colors.crisis : colors.textMuted },
            showUrgentHelp && styles.crisisTextUrgent,
          ]}>
            {showUrgentHelp ? 'Support is available now — ' : 'Need urgent support? '}
            <Text style={{ color: colors.crisis, fontWeight: '700' }}>
              {showUrgentHelp ? 'Tap to connect' : 'Tap here'}
            </Text>
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

interface ProgressIndicatorProps {
  phase: ProgressPhase;
  percent: number;
  colors: typeof Colors.light;
}

function ProgressIndicator({ phase, percent, colors }: ProgressIndicatorProps) {
  const config = PHASE_CONFIG[phase];
  
  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      style={[styles.progressContainer, { backgroundColor: colors.backgroundSecondary }]}
    >
      <View style={styles.progressContent}>
        <View style={styles.progressInfo}>
          <Ionicons 
            name={config.icon as any} 
            size={16} 
            color={phase === 'ready' ? colors.success : colors.primary} 
          />
          <Text style={[styles.progressLabel, { color: colors.text }]}>
            {config.label}
          </Text>
        </View>
        
        <View style={styles.progressSteps}>
          {(['listening', 'exploring', 'understanding', 'ready'] as ProgressPhase[]).map((step, i) => {
            const isActive = step === phase;
            const isPast = ['listening', 'exploring', 'understanding', 'ready'].indexOf(step) < 
                          ['listening', 'exploring', 'understanding', 'ready'].indexOf(phase);
            return (
              <View
                key={step}
                style={[
                  styles.progressStep,
                  {
                    backgroundColor: isPast || isActive 
                      ? (step === 'ready' ? colors.success : colors.primary)
                      : colors.border,
                    opacity: isActive ? 1 : isPast ? 0.7 : 0.3,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
      
      {/* Progress bar */}
      <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.progressFill,
            { 
              backgroundColor: phase === 'ready' ? colors.success : colors.primary,
              width: `${percent}%`,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
    zIndex: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  headerTitle: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold,
    letterSpacing: Typography.tracking.tight,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  finishButton: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  finishGradient: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    minWidth: 70,
    alignItems: 'center',
  },
  finishText: {
    color: '#FFFFFF',
    fontSize: Typography.sizes.sm,
    fontWeight: Typography.weights.semibold,
  },

  // Progress Indicator
  progressContainer: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  progressContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  progressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  progressLabel: {
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.medium,
  },
  progressSteps: {
    flexDirection: 'row',
    gap: 4,
  },
  progressStep: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  progressBar: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Messages
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xl,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.base,
    maxWidth: '88%',
  },
  userMessageContainer: {
    alignSelf: 'flex-end',
  },
  aiMessageContainer: {
    alignSelf: 'flex-start',
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
    marginTop: 4,
  },
  messageBubble: {
    padding: Spacing.base,
    borderRadius: BorderRadius.lg,
    maxWidth: '100%',
    ...Shadows.sm,
  },
  userBubble: {
    borderBottomRightRadius: BorderRadius.sm,
  },
  aiBubble: {
    borderBottomLeftRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  messageText: {
    fontSize: Typography.sizes.base,
    lineHeight: Typography.sizes.base * Typography.lineHeights.relaxed,
  },
  typingBubble: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 6,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  // Composer
  composerContainer: {
    // Bottom padding handled by composerAnimatedStyle for safe area
  },
  composerBlur: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: BorderRadius.xl,
    paddingLeft: Spacing.base,
    paddingRight: 6,
    paddingVertical: 6,
    gap: Spacing.sm,
    ...Shadows.sm,
  },
  input: {
    flex: 1,
    fontSize: Typography.sizes.base,
    maxHeight: 120,
    minHeight: 40,
    paddingVertical: Platform.OS === 'ios' ? Spacing.sm : Spacing.xs,
    lineHeight: Typography.sizes.base * Typography.lineHeights.normal,
  },
  sendButton: {
    marginBottom: 2,
  },
  sendGradient: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crisisReminder: {
    marginTop: Spacing.sm,
    marginBottom: 0,
  },
  crisisReminderInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.base,
    minHeight: 44, // Minimum touch target
    backgroundColor: 'rgba(220, 53, 69, 0.08)', // Subtle default background
  },
  crisisReminderUrgent: {
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(220, 53, 69, 0.4)',
    minHeight: 52,
  },
  crisisDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  crisisDotUrgent: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  crisisText: {
    fontSize: Typography.sizes.sm,
  },
  crisisTextUrgent: {
    fontSize: Typography.sizes.base,
    fontWeight: '600' as const,
  },
});
