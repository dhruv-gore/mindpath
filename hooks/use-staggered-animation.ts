/**
 * Staggered Animation System
 * 
 * Inspired by v0's approach: pool-based animation scheduling
 * that limits concurrent animations for smooth performance.
 */

import { useEffect, useRef, useState } from 'react';
import {
    Easing,
    SharedValue,
    useSharedValue,
    withDelay,
    withTiming,
} from 'react-native-reanimated';

// Animation pool to limit concurrent animations
type AnimationCallback = () => void;

interface AnimationPool {
  queue: AnimationCallback[];
  activeCount: number;
  maxConcurrent: number;
  staggerDelay: number;
}

const createAnimationPool = (maxConcurrent = 2, staggerDelay = 32): AnimationPool => ({
  queue: [],
  activeCount: 0,
  maxConcurrent,
  staggerDelay,
});

let globalPool = createAnimationPool();

const processQueue = () => {
  while (globalPool.activeCount < globalPool.maxConcurrent && globalPool.queue.length > 0) {
    const callback = globalPool.queue.shift();
    if (callback) {
      globalPool.activeCount++;
      callback();
    }
  }
};

const scheduleAnimation = (callback: AnimationCallback) => {
  globalPool.queue.push(callback);
  
  // Increase batch size if queue is getting long
  if (globalPool.queue.length > 10) {
    globalPool.maxConcurrent = Math.min(globalPool.maxConcurrent + 1, 6);
  }
  
  processQueue();
};

const completeAnimation = () => {
  globalPool.activeCount--;
  processQueue();
};

/**
 * Hook for staggered fade-in animation
 */
export function useStaggeredFadeIn(options: {
  duration?: number;
  delay?: number;
  enabled?: boolean;
} = {}) {
  const { duration = 400, delay = 0, enabled = true } = options;
  const opacity = useSharedValue(enabled ? 0 : 1);
  const translateY = useSharedValue(enabled ? 8 : 0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!enabled || hasAnimated.current) return;
    
    hasAnimated.current = true;
    
    scheduleAnimation(() => {
      opacity.value = withDelay(
        delay,
        withTiming(1, { 
          duration, 
          easing: Easing.out(Easing.cubic) 
        })
      );
      translateY.value = withDelay(
        delay,
        withTiming(0, { 
          duration, 
          easing: Easing.out(Easing.cubic) 
        })
      );
      
      setTimeout(() => {
        completeAnimation();
      }, duration + delay);
    });
  }, [enabled]);

  return {
    opacity,
    translateY,
  };
}

/**
 * Word-by-word fade animation for streaming text
 */
export function useWordFadeIn(
  text: string, 
  isStreaming: boolean,
  options: { wordDelay?: number; wordDuration?: number } = {}
) {
  const { wordDelay = 30, wordDuration = 200 } = options;
  const [displayedWords, setDisplayedWords] = useState<string[]>([]);
  const [wordOpacities, setWordOpacities] = useState<number[]>([]);
  const lastTextRef = useRef('');
  const animationFrame = useRef<number | null>(null);

  useEffect(() => {
    if (!isStreaming) {
      // Not streaming - show all text immediately
      const words = text.split(' ').filter(Boolean);
      setDisplayedWords(words);
      setWordOpacities(words.map(() => 1));
      return;
    }

    const words = text.split(' ').filter(Boolean);
    const newWordsStart = lastTextRef.current.split(' ').filter(Boolean).length;
    
    // Add new words with fade
    if (words.length > displayedWords.length) {
      const newWords = words.slice(displayedWords.length);
      
      setDisplayedWords(words);
      setWordOpacities(prev => {
        const updated = [...prev];
        // Start new words at 0 opacity
        for (let i = prev.length; i < words.length; i++) {
          updated[i] = 0;
        }
        return updated;
      });
      
      // Animate new words in with stagger
      newWords.forEach((_, idx) => {
        const wordIndex = displayedWords.length + idx;
        setTimeout(() => {
          setWordOpacities(prev => {
            const updated = [...prev];
            updated[wordIndex] = 1;
            return updated;
          });
        }, idx * wordDelay);
      });
    }
    
    lastTextRef.current = text;
    
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [text, isStreaming]);

  return { displayedWords, wordOpacities };
}

/**
 * Message list animation context
 */
export interface MessageAnimationState {
  isNewMessageAnimating: SharedValue<boolean>;
  lastMessageIndex: SharedValue<number>;
}

export function useMessageAnimationState(): MessageAnimationState {
  const isNewMessageAnimating = useSharedValue(false);
  const lastMessageIndex = useSharedValue(-1);

  return {
    isNewMessageAnimating,
    lastMessageIndex,
  };
}

/**
 * First message slide-up animation (like v0)
 */
export function useFirstMessageAnimation(options: {
  enabled: boolean;
  onComplete?: () => void;
}) {
  const { enabled, onComplete } = options;
  const translateY = useSharedValue(enabled ? 100 : 0);
  const opacity = useSharedValue(enabled ? 0 : 1);
  const scale = useSharedValue(enabled ? 0.95 : 1);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!enabled || hasAnimated.current) return;
    
    hasAnimated.current = true;

    // Spring-like animation for position
    translateY.value = withTiming(0, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
    
    // Fade in
    opacity.value = withTiming(1, {
      duration: 350,
      easing: Easing.out(Easing.quad),
    });
    
    // Slight scale
    scale.value = withTiming(1, {
      duration: 400,
      easing: Easing.out(Easing.cubic),
    }, (finished) => {
      if (finished && onComplete) {
        onComplete();
      }
    });
  }, [enabled]);

  return { translateY, opacity, scale };
}

