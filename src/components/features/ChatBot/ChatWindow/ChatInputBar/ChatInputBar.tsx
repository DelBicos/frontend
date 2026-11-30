import React, { useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useColors } from '@theme/ThemeProvider';
import { ChatBotState } from '@stores/ChatBot/types';
import { createStyles } from '../styles';

interface ChatInputBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  loading: boolean;
  rateLimitCountdown: number;
  conversationState: ChatBotState | null;
  inputRef: React.RefObject<TextInput | null>;
  isRecording?: boolean;
  isVoicePreparing?: boolean;
  recordingDurationMillis?: number;
  maxRecordingDurationMillis?: number;
  /** Sem esta função não há gravação de voz (ex.: visitante sem login). */
  onVoicePress?: () => void;
  onVoiceCancel?: () => void;
}

/** Placeholder do campo: lembra que dá para escrever ou falar. */
export const VOICE_HINT = 'Digite ou grave um áudio';
/** Placeholder quando só há texto. */
export const TEXT_HINT = 'Digite sua mensagem';

/**
 * Rodapé do chatbot, numa linha só:
 * - Sem texto, o botão da direita grava áudio (microfone); com texto, envia.
 * - Durante a gravação, o tempo ocupa o lugar do campo, o botão da direita
 *   envia o áudio e o botão de descartar aparece no lado oposto.
 * Teclado muda para numérico quando o bot aguarda um ID de agendamento.
 */
export const ChatInputBar: React.FC<ChatInputBarProps> = ({
  value,
  onChangeText,
  onSend,
  loading,
  rateLimitCountdown,
  conversationState,
  inputRef,
  isRecording = false,
  isVoicePreparing = false,
  recordingDurationMillis = 0,
  maxRecordingDurationMillis = 0,
  onVoicePress,
  onVoiceCancel,
}) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isVoiceDisabled = loading || rateLimitCountdown > 0 || isVoicePreparing;
  const voiceEnabled = !!onVoicePress;
  const isVoiceMode =
    voiceEnabled && (isRecording || isVoicePreparing || !value.trim());
  const isActionDisabled = isVoiceMode
    ? isVoiceDisabled
    : loading || !value.trim();
  const recordingSeconds = Math.floor(recordingDurationMillis / 1000);
  const maxRecordingSeconds = Math.floor(maxRecordingDurationMillis / 1000);

  const actionLabel = isVoicePreparing
    ? 'Preparando o microfone'
    : isRecording
      ? `Enviar áudio, ${recordingSeconds} segundos gravados`
      : isVoiceMode
        ? 'Gravar comando de voz'
        : 'Enviar mensagem';

  const actionIcon = isVoiceMode && !isRecording ? 'microphone' : 'send';

  return (
    <View style={styles.footer}>
      {isRecording && (
        <TouchableOpacity
          testID="chat-voice-cancel-button"
          style={styles.roundButton}
          onPress={onVoiceCancel}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Descartar gravação de áudio"
          accessibilityHint="Apaga a gravação sem enviar ao assistente">
          <FontAwesome name="trash" size={14} color={colors.textOnAccent} />
        </TouchableOpacity>
      )}

      {isRecording || isVoicePreparing ? (
        <View
          style={styles.recordingInfo}
          accessibilityLiveRegion={isRecording ? 'polite' : 'none'}>
          {isRecording && <View style={styles.recordingDot} />}
          <Text style={styles.recordingText} numberOfLines={1}>
            {isRecording
              ? `Gravando ${recordingSeconds}s de ${maxRecordingSeconds}s`
              : 'Preparando o microfone...'}
          </Text>
        </View>
      ) : (
        <TextInput
          testID="chat-message-input"
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={voiceEnabled ? VOICE_HINT : TEXT_HINT}
          placeholderTextColor={colors.textTertiary}
          returnKeyType="send"
          onSubmitEditing={onSend}
          blurOnSubmit={false}
          multiline={false}
          maxLength={2000}
          editable={!loading}
          keyboardType={
            conversationState === 'AGUARDANDO_ID_AGENDAMENTO'
              ? 'numeric'
              : 'default'
          }
          accessibilityLabel="Campo de mensagem"
          accessibilityHint={
            voiceEnabled
              ? 'Digite e pressione enviar, ou deixe vazio e toque no microfone para falar'
              : 'Digite e pressione enviar'
          }
        />
      )}

      <TouchableOpacity
        testID="chat-send-button"
        style={[
          styles.roundButton,
          isActionDisabled && styles.roundButtonDisabled,
        ]}
        onPress={isVoiceMode ? onVoicePress : onSend}
        disabled={isActionDisabled}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        accessibilityState={{
          disabled: isActionDisabled,
          busy: loading || isVoicePreparing,
        }}>
        {loading || isVoicePreparing ? (
          <ActivityIndicator size="small" color={colors.textOnAccent} />
        ) : (
          <FontAwesome
            name={actionIcon}
            size={14}
            color={colors.textOnAccent}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};
