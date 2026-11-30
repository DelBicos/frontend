import React from 'react';
import { StyleSheet } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { ChatWidget } from '../ChatWidget/ChatWidget';

let mockMessages: { id: string; role: 'user' | 'bot'; text: string }[] = [];

jest.mock('@stores/ChatBot', () => ({
  // O balão diário fica de fora aqui (o dia salvo ainda não foi lido);
  // ele tem testes próprios em OwlButton.test.tsx.
  useChatBotStore: () => ({
    messages: mockMessages,
    hasHydrated: false,
    introShownOn: null,
    markIntroShown: jest.fn(),
  }),
}));

jest.mock('@assets/DelBicos_Corujinha2.svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <View testID="owl-logo" /> };
});

jest.mock('../ChatWindow', () => {
  const { TouchableOpacity, Text } = jest.requireActual('react-native');
  return {
    ChatWindow: ({ onClose }: { onClose: () => void }) => (
      <TouchableOpacity onPress={onClose} accessibilityLabel="Minimizar chat">
        <Text>Conversa</Text>
      </TouchableOpacity>
    ),
  };
});

describe('ChatWidget', () => {
  beforeEach(() => {
    mockMessages = [];
  });

  it('deve mostrar a corujinha da DelBicos no botão flutuante', () => {
    const { getByLabelText, getByTestId, queryByText } = render(<ChatWidget />);

    expect(getByLabelText('Abrir assistente de agendamentos')).toBeTruthy();
    expect(getByTestId('owl-logo')).toBeTruthy();
    expect(queryByText('Conversa')).toBeNull();
  });

  it('deve abrir uma janela pequena no canto e minimizar de volta ao botão', () => {
    const { getByTestId, getByText, getByLabelText, queryByTestId } = render(
      <ChatWidget bottomOffset={24} />,
    );

    fireEvent.press(getByTestId('chat-widget-button'));

    expect(getByText('Conversa')).toBeTruthy();
    expect(queryByTestId('chat-widget-button')).toBeNull();
    const panel = StyleSheet.flatten(
      getByLabelText('Janela do assistente').props.style,
    );
    expect(panel).toMatchObject({ position: 'absolute', bottom: 24 });
    expect(panel.width).toBeLessThanOrEqual(360);
    expect(panel.height).toBeLessThanOrEqual(520);

    fireEvent.press(getByLabelText('Minimizar chat'));

    expect(getByTestId('chat-widget-button')).toBeTruthy();
  });

  it('deve contar as respostas do bot depois da última mensagem do usuário', () => {
    mockMessages = [
      { id: '1', role: 'bot', text: 'Olá' },
      { id: '2', role: 'user', text: 'oi' },
      { id: '3', role: 'bot', text: 'Em que posso ajudar?' },
      { id: '4', role: 'bot', text: 'Escolha uma opção' },
    ];
    const { getByText } = render(<ChatWidget />);

    expect(getByText('2')).toBeTruthy();
  });
});
