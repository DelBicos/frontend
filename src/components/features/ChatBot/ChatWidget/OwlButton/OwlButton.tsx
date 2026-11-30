import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useColors } from '@theme/ThemeProvider';
import { useChatBotStore } from '@stores/ChatBot';
import OwlLogo from '@assets/DelBicos_Corujinha2.svg';
import { createStyles, FAB_SIZE } from '../styles';

export const INTRO_TEXT =
  'Oi! Sou o assistente DelBicos. Se precisar de qualquer coisa, é só me chamar aqui na corujinha.';
/** Tempo que o balão e o pulsar ficam visíveis. */
export const INTRO_DURATION_MS = 5000;
const FADE_MS = 400;
const PULSE_SCALE = 1.08;
const PULSE_HALF_MS = 600;

/** Dia local no formato AAAA-MM-DD (o "dia" da pessoa, não o de UTC). */
const localDayKey = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

interface OwlButtonProps {
  bottomOffset: number;
  unreadCount: number;
  onPress: () => void;
}

/**
 * Botão flutuante com a corujinha. No primeiro acesso do dia mostra um balão
 * de apresentação e pulsa por alguns segundos; depois o balão some.
 */
export const OwlButton: React.FC<OwlButtonProps> = ({
  bottomOffset,
  unreadCount,
  onPress,
}) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { hasHydrated, introShownOn, markIntroShown } = useChatBotStore();
  const [showIntro, setShowIntro] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const introOpacity = useRef(new Animated.Value(0)).current;

  // Decide uma vez por dia, só depois de ler o dia salvo no aparelho.
  useEffect(() => {
    if (!hasHydrated) return;
    const today = localDayKey(new Date());
    if (introShownOn === today) return;
    markIntroShown(today);
    setShowIntro(true);
  }, [hasHydrated, introShownOn, markIntroShown]);

  useEffect(() => {
    if (!showIntro) return;
    let cancelled = false;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: PULSE_SCALE,
          duration: PULSE_HALF_MS,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: PULSE_HALF_MS,
          useNativeDriver: true,
        }),
      ]),
    );

    Animated.timing(introOpacity, {
      toValue: 1,
      duration: FADE_MS,
      useNativeDriver: true,
    }).start();
    // Quem pediu menos movimento vê o balão, mas o botão não pulsa.
    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (!reduceMotion && !cancelled) loop.start();
      })
      .catch(() => {
        if (!cancelled) loop.start();
      });

    const timer = setTimeout(() => {
      loop.stop();
      pulse.setValue(1);
      Animated.timing(introOpacity, {
        toValue: 0,
        duration: FADE_MS,
        useNativeDriver: true,
      }).start(() => setShowIntro(false));
    }, INTRO_DURATION_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      loop.stop();
      pulse.setValue(1);
    };
  }, [showIntro, pulse, introOpacity]);

  return (
    <View style={[styles.fab, { bottom: bottomOffset }]}>
      {showIntro && (
        <Animated.View
          style={[styles.intro, { opacity: introOpacity }]}
          accessibilityLiveRegion="polite">
          <Pressable
            onPress={onPress}
            accessibilityRole="button"
            accessibilityHint="Abre o assistente">
            <Text style={styles.introText}>{INTRO_TEXT}</Text>
          </Pressable>
        </Animated.View>
      )}

      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : String(unreadCount)}
          </Text>
        </View>
      )}

      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <TouchableOpacity
          testID="chat-widget-button"
          style={styles.fabButton}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel="Abrir assistente de agendamentos">
          <OwlLogo width={FAB_SIZE} height={FAB_SIZE} />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};
