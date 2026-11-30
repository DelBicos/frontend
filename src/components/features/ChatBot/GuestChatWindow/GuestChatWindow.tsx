import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { navigationRef } from '@screens/navigationRef';
import { useColors } from '@theme/ThemeProvider';
import { useChatBotStore } from '@stores/ChatBot';
import { ChatBotMessage } from '@stores/ChatBot/types';
import { TypingIndicator } from '../TypingIndicator';
import { QuickReplies } from '../QuickReplies';
import { ChatHeader } from '../ChatWindow/ChatHeader';
import { ChatInputBar } from '../ChatWindow/ChatInputBar';
import { MessageBubble } from '../ChatWindow/MessageBubble';
import { createStyles as createWindowStyles } from '../ChatWindow/styles';
import { createStyles } from './styles';

export const GUEST_WELCOME =
  'Olá! Posso mostrar os serviços da DelBicos. Me conte o que você precisa.';
export const LOGIN_PROMPT =
  'Entre na sua conta para agendar e acompanhar seus pedidos.';

// Mensagens de visitante não trazem ações de agendamento.
const noop = () => {};

interface GuestChatWindowProps {
  /** Minimiza a janela. */
  onClose: () => void;
}

/**
 * Assistente para quem ainda não entrou na conta: conversa só em memória,
 * sem voz, e com atalhos para entrar ou criar conta quando o assistente
 * pede (agendar, consultar, cancelar...).
 */
export const GuestChatWindow: React.FC<GuestChatWindowProps> = ({
  onClose,
}) => {
  const colors = useColors();
  const windowStyles = useMemo(() => createWindowStyles(colors), [colors]);
  const styles = useMemo(() => createStyles(colors), [colors]);
  const listRef = useRef<FlatList<ChatBotMessage>>(null);
  const inputRef = useRef<TextInput>(null);
  const [inputText, setInputText] = useState('');
  const {
    guestMessages,
    guestLoading,
    guestError,
    guestRequiresLogin,
    sendGuestMessage,
    clearGuestChat,
  } = useChatBotStore();

  useEffect(() => {
    if (guestMessages.length === 0) return;
    const t = setTimeout(
      () => listRef.current?.scrollToEnd({ animated: true }),
      80,
    );
    return () => clearTimeout(t);
  }, [guestMessages.length]);

  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || guestLoading) return;
    setInputText('');
    void sendGuestMessage(text);
  }, [inputText, guestLoading, sendGuestMessage]);

  const goTo = useCallback(
    (route: 'Login' | 'Register') => {
      if (navigationRef.isReady()) navigationRef.navigate(route);
      onClose();
    },
    [onClose],
  );

  const lastMessage = guestMessages[guestMessages.length - 1];
  const quickReplies =
    lastMessage?.role === 'bot' ? lastMessage.quickReplies : undefined;

  return (
    <KeyboardAvoidingView
      style={windowStyles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ChatHeader
        onClear={clearGuestChat}
        restartDisabled={guestLoading}
        onClose={onClose}
        closeLabel="Minimizar"
      />

      <FlatList
        ref={listRef}
        data={guestMessages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={windowStyles.messagesList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <View style={windowStyles.emptyState}>
            <FontAwesome
              name="comment-o"
              size={32}
              color={colors.textSecondary}
            />
            <Text style={windowStyles.emptyText}>{GUEST_WELCOME}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            onReschedule={noop}
            onCancel={noop}
            isActionPending={false}
          />
        )}
      />

      {guestLoading && <TypingIndicator />}

      {guestError && (
        <View
          style={[
            windowStyles.errorBanner,
            { backgroundColor: colors.errorBackground },
          ]}>
          <Text style={[windowStyles.errorText, { color: colors.errorText }]}>
            {guestError}
          </Text>
        </View>
      )}

      {!guestLoading && (
        <QuickReplies
          quickReplies={quickReplies}
          onSelect={(value) => void sendGuestMessage(value)}
        />
      )}

      {guestRequiresLogin && !guestLoading && (
        <View style={styles.loginPrompt}>
          <Text style={styles.loginText}>{LOGIN_PROMPT}</Text>
          <View style={styles.loginActions}>
            <TouchableOpacity
              style={styles.loginButton}
              onPress={() => goTo('Login')}
              accessibilityRole="button">
              <Text style={styles.loginButtonText}>Entrar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.registerButton}
              onPress={() => goTo('Register')}
              accessibilityRole="button">
              <Text style={styles.registerButtonText}>Criar conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ChatInputBar
        value={inputText}
        onChangeText={setInputText}
        onSend={handleSend}
        loading={guestLoading}
        rateLimitCountdown={0}
        conversationState={null}
        inputRef={inputRef}
      />
    </KeyboardAvoidingView>
  );
};
