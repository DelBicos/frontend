import React, { useMemo } from 'react';
import { Linking, Platform, Text, View } from 'react-native';
import { useColors } from '@theme/ThemeProvider';
import { ChatBotMessage, ChatBotAction } from '@stores/ChatBot/types';
import { ChatBotAppointmentCard } from '../../ChatBotAppointmentCard';
import { createStyles } from '../styles';

/** Endereços http(s) dentro do texto (ex.: o link da documentação). */
const URL_PATTERN = /(https?:\/\/[^\s]+)/g;

const openLink = (url: string) => {
  // No web, abre em outra aba para não perder a conversa.
  if (Platform.OS === 'web') window.open(url, '_blank', 'noopener');
  else void Linking.openURL(url);
};

interface MessageBubbleProps {
  message: ChatBotMessage;
  onReschedule: (action: ChatBotAction) => void;
  onCancel: (action: ChatBotAction) => void;
  isActionPending: boolean;
}

/**
 * Balão de uma mensagem individual do chat.
 * React.memo evita re-render de todos os balões ao digitar no input
 * ou quando o estado de loading muda — apenas os props alterados re-renderizam.
 */
export const MessageBubble: React.FC<MessageBubbleProps> = React.memo(
  ({ message, onReschedule, onCancel, isActionPending }) => {
    const colors = useColors();
    const isUser = message.role === 'user';
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
      <View
        style={[
          styles.bubbleRow,
          isUser ? styles.bubbleRowUser : styles.bubbleRowBot,
        ]}>
        {/* Appointment card embedded in bot message */}
        {!isUser &&
          message.action?.type === 'confirm_appointment' &&
          message.action.appointment && (
            <ChatBotAppointmentCard
              appointment={message.action.appointment}
              onReschedule={() => onReschedule(message.action!)}
              onCancel={() => onCancel(message.action!)}
              disabled={isActionPending}
            />
          )}

        {/* Text bubble */}
        {message.text ? (
          <View
            style={[
              styles.bubble,
              isUser ? styles.bubbleUser : styles.bubbleBot,
            ]}
            accessibilityRole="text"
            accessibilityLabel={`${isUser ? 'Você' : 'Assistente'}: ${message.text}`}>
            <Text
              style={[
                styles.bubbleText,
                isUser ? styles.bubbleTextUser : styles.bubbleTextBot,
              ]}>
              {message.text.split(URL_PATTERN).map((part, index) =>
                index % 2 === 1 ? (
                  <Text
                    key={index}
                    style={styles.bubbleLink}
                    onPress={() => openLink(part)}
                    accessibilityRole="link">
                    {part}
                  </Text>
                ) : (
                  part
                ),
              )}
            </Text>
          </View>
        ) : null}
      </View>
    );
  },
);

MessageBubble.displayName = 'MessageBubble';
