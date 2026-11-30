import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  TouchableOpacity,
  Platform,
  Text,
  useWindowDimensions,
} from 'react-native';
import { useColors } from '@theme/ThemeProvider';
import { useChatBotStore } from '@stores/ChatBot';
import OwlLogo from '@assets/DelBicos_Corujinha2.svg';
import { ChatWindow } from '../ChatWindow';
import { createStyles, EDGE_GAP, FAB_SIZE } from './styles';

const WINDOW_MAX_WIDTH = 360;
const WINDOW_MAX_HEIGHT = 520;
/** Fração máxima da altura da tela que a janela pode ocupar. */
const WINDOW_MAX_SCREEN_RATIO = 0.7;

interface ChatWidgetProps {
  /** Distância do botão e da janela até a base da tela. Default: 80. */
  bottomOffset?: number;
}

/**
 * Botão flutuante (corujinha da DelBicos) que abre o assistente numa janela
 * pequena no canto da tela, como os chats do LinkedIn e do Facebook.
 * Minimizar fecha a janela e volta ao botão; a conversa fica no store.
 */
export const ChatWidget: React.FC<ChatWidgetProps> = ({
  bottomOffset = 80,
}) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const { messages } = useChatBotStore();

  // Conta mensagens do bot após a última mensagem do usuário (passagem única)
  const unreadCount = useMemo(() => {
    if (open) return 0;
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return 0;
    let count = 0;
    for (let i = lastUserIdx + 1; i < messages.length; i++) {
      if (messages[i].role === 'bot') count++;
    }
    return count;
  }, [messages, open]);

  const openWindow = useCallback(() => setOpen(true), []);
  const minimizeWindow = useCallback(() => setOpen(false), []);

  // Web: minimizar com Escape
  useEffect(() => {
    if (Platform.OS !== 'web' || !open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') minimizeWindow();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, minimizeWindow]);

  if (open) {
    const windowWidth = Math.min(WINDOW_MAX_WIDTH, screenWidth - EDGE_GAP * 2);
    const windowHeight = Math.min(
      WINDOW_MAX_HEIGHT,
      Math.round(screenHeight * WINDOW_MAX_SCREEN_RATIO),
      screenHeight - bottomOffset - EDGE_GAP,
    );

    return (
      <View
        style={[
          styles.window,
          { bottom: bottomOffset, width: windowWidth, height: windowHeight },
        ]}
        accessibilityLabel="Janela do assistente">
        <ChatWindow onClose={minimizeWindow} closeLabel="Minimizar" />
      </View>
    );
  }

  return (
    <View style={[styles.fab, { bottom: bottomOffset }]}>
      {unreadCount > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {unreadCount > 9 ? '9+' : String(unreadCount)}
          </Text>
        </View>
      )}
      <TouchableOpacity
        testID="chat-widget-button"
        style={styles.fabButton}
        onPress={openWindow}
        accessibilityRole="button"
        accessibilityLabel="Abrir assistente de agendamentos">
        <OwlLogo width={FAB_SIZE} height={FAB_SIZE} />
      </TouchableOpacity>
    </View>
  );
};
