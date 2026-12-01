import React, { useCallback, useEffect, useMemo } from 'react';
import { View, Platform, useWindowDimensions } from 'react-native';
import { useColors } from '@theme/ThemeProvider';
import { useChatBotStore } from '@stores/ChatBot';
import { ChatWindow } from '../ChatWindow';
import { GuestChatWindow } from '../GuestChatWindow';
import { OwlButton } from './OwlButton';
import { createStyles, EDGE_GAP, WEB_WINDOW_RIGHT } from './styles';

const WINDOW_MAX_WIDTH = 360;
const WINDOW_MAX_HEIGHT = 520;
/** Fração máxima da altura da tela que a janela pode ocupar. */
const WINDOW_MAX_SCREEN_RATIO = 0.7;

interface ChatWidgetProps {
  /** Distância do botão e da janela até a base da tela. Default: 80. */
  bottomOffset?: number;
  /** Visitante sem login: usa o assistente público, sem sessão nem voz. */
  guest?: boolean;
}

/**
 * Botão flutuante (corujinha da DelBicos) que abre o assistente numa janela
 * pequena no canto da tela, como os chats do LinkedIn e do Facebook.
 * Minimizar fecha a janela e volta ao botão; a conversa fica no store.
 */
export const ChatWidget: React.FC<ChatWidgetProps> = ({
  bottomOffset = 80,
  guest = false,
}) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const {
    messages: sessionMessages,
    guestMessages,
    assistantOpen: open,
    setAssistantOpen,
  } = useChatBotStore();
  const messages = guest ? guestMessages : sessionMessages;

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

  // Aberta no store: outras telas (ex.: Central de Ajuda) também abrem a janela.
  const openWindow = useCallback(
    () => setAssistantOpen(true),
    [setAssistantOpen],
  );
  const minimizeWindow = useCallback(
    () => setAssistantOpen(false),
    [setAssistantOpen],
  );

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
    const rightGap = Platform.OS === 'web' ? WEB_WINDOW_RIGHT : EDGE_GAP;
    const windowWidth = Math.min(
      WINDOW_MAX_WIDTH,
      screenWidth - rightGap - EDGE_GAP,
    );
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
        {guest ? (
          <GuestChatWindow onClose={minimizeWindow} />
        ) : (
          <ChatWindow onClose={minimizeWindow} closeLabel="Minimizar" />
        )}
      </View>
    );
  }

  return (
    <OwlButton
      bottomOffset={bottomOffset}
      unreadCount={unreadCount}
      onPress={openWindow}
    />
  );
};
