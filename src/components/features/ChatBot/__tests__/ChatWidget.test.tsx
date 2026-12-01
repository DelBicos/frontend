import React from 'react';
import { StyleSheet } from 'react-native';
import { act, render, fireEvent } from '@testing-library/react-native';
import { ChatWidget } from '../ChatWidget/ChatWidget';

type MockMessage = { id: string; role: 'user' | 'bot'; text: string };
let mockMessages: MockMessage[] = [];
let mockGuestMessages: MockMessage[] = [];

jest.mock('@stores/ChatBot', () => {
  // Estado real só para a janela aberta: o botão e o "minimizar" mudam o store.
  const { create } = jest.requireActual('zustand');
  const openStore = create(
    (set: (state: { assistantOpen: boolean }) => void) => ({
      assistantOpen: false,
      setAssistantOpen: (open: boolean) => set({ assistantOpen: open }),
    }),
  );
  return {
    mockOpenStore: openStore,
    // O balão diário fica de fora aqui (o dia salvo ainda não foi lido);
    // ele tem testes próprios em OwlButton.test.tsx.
    useChatBotStore: () => ({
      ...openStore(),
      messages: mockMessages,
      guestMessages: mockGuestMessages,
      hasHydrated: false,
      introShownOn: null,
      markIntroShown: jest.fn(),
    }),
  };
});

jest.mock('@assets/DelBicos_Corujinha2.svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <View testID="owl-logo" /> };
});

jest.mock('../GuestChatWindow', () => {
  const { Text } = jest.requireActual('react-native');
  return { GuestChatWindow: () => <Text>Conversa de visitante</Text> };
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
    mockGuestMessages = [];
    jest
      .requireMock('@stores/ChatBot')
      .mockOpenStore.setState({ assistantOpen: false });
  });

  it('abre a janela quando outra tela pede pelo store', () => {
    const { getByText, queryByTestId } = render(<ChatWidget />);

    act(() => {
      jest
        .requireMock('@stores/ChatBot')
        .mockOpenStore.setState({ assistantOpen: true });
    });

    expect(getByText('Conversa')).toBeTruthy();
    expect(queryByTestId('chat-widget-button')).toBeNull();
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

  it('abre a conversa de visitante e conta só as respostas dela', () => {
    mockMessages = [
      { id: '1', role: 'user', text: 'oi' },
      { id: '2', role: 'bot', text: 'olá' },
    ];
    mockGuestMessages = [
      { id: 'g1', role: 'user', text: 'limpeza' },
      { id: 'g2', role: 'bot', text: 'Encontrei' },
      { id: 'g3', role: 'bot', text: 'Entre para agendar' },
    ];
    const { getByText, getByTestId, queryByText } = render(
      <ChatWidget guest />,
    );

    expect(getByText('2')).toBeTruthy();
    fireEvent.press(getByTestId('chat-widget-button'));

    expect(getByText('Conversa de visitante')).toBeTruthy();
    expect(queryByText('Conversa')).toBeNull();
  });
});
