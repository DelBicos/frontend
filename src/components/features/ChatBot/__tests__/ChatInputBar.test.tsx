import React from 'react';
import { TextInput } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import {
  ChatInputBar,
  TEXT_HINT,
  VOICE_HINT,
} from '../ChatWindow/ChatInputBar/ChatInputBar';

const renderBar = (
  props: Partial<React.ComponentProps<typeof ChatInputBar>> = {},
) => {
  const handlers = {
    onChangeText: jest.fn(),
    onSend: jest.fn(),
    onVoicePress: jest.fn(),
    onVoiceCancel: jest.fn(),
  };
  const utils = render(
    <ChatInputBar
      value=""
      loading={false}
      rateLimitCountdown={0}
      conversationState={null}
      inputRef={React.createRef<TextInput>()}
      isRecording={false}
      isVoicePreparing={false}
      recordingDurationMillis={0}
      maxRecordingDurationMillis={60_000}
      {...handlers}
      {...props}
    />,
  );
  return { ...utils, ...handlers };
};

const isDisabled = (getByTestId: (id: string) => any, id: string) =>
  getByTestId(id).props.accessibilityState?.disabled;

describe('ChatInputBar', () => {
  // ─── VOZ ─────────────────────────────────────────────
  it('deve exibir a dica "Digite ou grave um áudio" no campo', () => {
    const { getByPlaceholderText } = renderBar();

    expect(getByPlaceholderText(VOICE_HINT)).toBeTruthy();
  });

  it('deve gravar pelo botão de enviar quando o campo está vazio', () => {
    const { getByTestId, getByLabelText, onVoicePress, onSend } = renderBar();

    expect(getByTestId('chat-send-button')).toBe(
      getByLabelText('Gravar comando de voz'),
    );
    fireEvent.press(getByTestId('chat-send-button'));

    expect(onVoicePress).toHaveBeenCalledTimes(1);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('deve trocar o campo pelo tempo de gravação e enviar o áudio pelo botão de enviar', () => {
    const { getByText, queryByTestId, getByLabelText, onVoicePress } =
      renderBar({ isRecording: true, recordingDurationMillis: 12_400 });

    expect(getByText('Gravando 12s de 60s')).toBeTruthy();
    expect(queryByTestId('chat-message-input')).toBeNull();

    fireEvent.press(getByLabelText('Enviar áudio, 12 segundos gravados'));
    expect(onVoicePress).toHaveBeenCalledTimes(1);
  });

  it('deve descartar a gravação pelo botão do lado oposto ao enviar', () => {
    const { getByTestId, onVoiceCancel, onVoicePress } = renderBar({
      isRecording: true,
    });

    fireEvent.press(getByTestId('chat-voice-cancel-button'));

    expect(onVoiceCancel).toHaveBeenCalledTimes(1);
    expect(onVoicePress).not.toHaveBeenCalled();
  });

  it('não deve exibir o descarte fora da gravação', () => {
    const { queryByTestId } = renderBar();

    expect(queryByTestId('chat-voice-cancel-button')).toBeNull();
  });

  it('deve avisar enquanto prepara o microfone e bloquear o botão', () => {
    const { getByText, getByTestId } = renderBar({ isVoicePreparing: true });

    expect(getByText('Preparando o microfone...')).toBeTruthy();
    expect(isDisabled(getByTestId, 'chat-send-button')).toBe(true);
  });

  it('deve bloquear a gravação durante o limite de mensagens', () => {
    const { getByTestId } = renderBar({ rateLimitCountdown: 10 });

    expect(isDisabled(getByTestId, 'chat-send-button')).toBe(true);
  });

  // ─── TEXTO ───────────────────────────────────────────
  it.each(['', '   '])(
    'não deve enviar texto com o campo "%s" (o botão grava áudio)',
    (value) => {
      const { getByTestId, onSend, onVoicePress } = renderBar({ value });

      fireEvent.press(getByTestId('chat-send-button'));

      expect(onSend).not.toHaveBeenCalled();
      expect(onVoicePress).toHaveBeenCalledTimes(1);
    },
  );

  it('deve enviar quando houver texto', () => {
    const { getByTestId, getByLabelText, onSend, onVoicePress } = renderBar({
      value: 'quero uma limpeza',
    });

    fireEvent.press(getByLabelText('Enviar mensagem'));

    expect(getByTestId('chat-send-button')).toBeTruthy();
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onVoicePress).not.toHaveBeenCalled();
  });

  it('deve bloquear campo e envio enquanto o assistente responde', () => {
    const { getByTestId } = renderBar({ value: 'oi', loading: true });

    expect(getByTestId('chat-message-input').props.editable).toBe(false);
    expect(isDisabled(getByTestId, 'chat-send-button')).toBe(true);
  });

  it('deve repassar o que o usuário digita', () => {
    const { getByTestId, onChangeText } = renderBar();

    fireEvent.changeText(getByTestId('chat-message-input'), 'sexta às 14h');

    expect(onChangeText).toHaveBeenCalledWith('sexta às 14h');
  });

  it('deve usar teclado numérico quando o bot aguarda o ID do agendamento', () => {
    const { getByTestId } = renderBar({
      conversationState: 'AGUARDANDO_ID_AGENDAMENTO',
    });

    expect(getByTestId('chat-message-input').props.keyboardType).toBe(
      'numeric',
    );
  });

  // ─── SEM VOZ (VISITANTE) ─────────────────────────────
  describe('sem gravação de voz', () => {
    const renderTextOnly = (value: string) => {
      const onSend = jest.fn();
      const utils = render(
        <ChatInputBar
          value={value}
          onChangeText={jest.fn()}
          onSend={onSend}
          loading={false}
          rateLimitCountdown={0}
          conversationState={null}
          inputRef={React.createRef<TextInput>()}
        />,
      );
      return { ...utils, onSend };
    };

    it('não oferece o microfone e bloqueia o envio com o campo vazio', () => {
      const { getByPlaceholderText, getByTestId, queryByLabelText } =
        renderTextOnly('');

      expect(getByPlaceholderText(TEXT_HINT)).toBeTruthy();
      expect(queryByLabelText('Gravar comando de voz')).toBeNull();
      expect(isDisabled(getByTestId, 'chat-send-button')).toBe(true);
    });

    it('envia o texto digitado', () => {
      const { getByLabelText, onSend } = renderTextOnly('limpeza');

      fireEvent.press(getByLabelText('Enviar mensagem'));

      expect(onSend).toHaveBeenCalledTimes(1);
    });
  });
});
