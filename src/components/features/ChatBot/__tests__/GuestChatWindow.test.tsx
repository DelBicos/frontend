import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import {
  GUEST_WELCOME,
  GuestChatWindow,
  LOGIN_PROMPT,
} from '../GuestChatWindow/GuestChatWindow';

const mockNavigate = jest.fn();
jest.mock('@screens/navigationRef', () => ({
  navigationRef: {
    isReady: () => true,
    navigate: (...args: unknown[]) => mockNavigate(...args),
  },
}));

jest.mock('@assets/DelBicos_Corujinha2.svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <View /> };
});

const mockSendGuestMessage = jest.fn();
const mockClearGuestChat = jest.fn();
let mockStore: Record<string, unknown>;

jest.mock('@stores/ChatBot', () => ({
  useChatBotStore: () => mockStore,
}));

const buildStore = (overrides: Record<string, unknown> = {}) => ({
  guestMessages: [],
  guestLoading: false,
  guestError: null,
  guestRequiresLogin: false,
  sendGuestMessage: mockSendGuestMessage,
  clearGuestChat: mockClearGuestChat,
  ...overrides,
});

describe('GuestChatWindow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStore = buildStore();
  });

  it('dá as boas-vindas, sem microfone', () => {
    const { getByText, getByPlaceholderText, queryByLabelText } = render(
      <GuestChatWindow onClose={jest.fn()} />,
    );

    expect(getByText(GUEST_WELCOME)).toBeTruthy();
    expect(getByPlaceholderText('Digite sua mensagem')).toBeTruthy();
    expect(queryByLabelText('Gravar comando de voz')).toBeNull();
    expect(queryByLabelText(LOGIN_PROMPT)).toBeNull();
  });

  it('envia o texto digitado ao assistente público', () => {
    const { getByTestId, getByLabelText } = render(
      <GuestChatWindow onClose={jest.fn()} />,
    );

    fireEvent.changeText(getByTestId('chat-message-input'), ' limpeza ');
    fireEvent.press(getByLabelText('Enviar mensagem'));

    expect(mockSendGuestMessage).toHaveBeenCalledWith('limpeza');
  });

  it('oferece os serviços encontrados como respostas rápidas', () => {
    mockStore = buildStore({
      guestMessages: [
        { id: '1', role: 'user', text: 'limpeza', createdAt: '' },
        {
          id: '2',
          role: 'bot',
          text: 'Encontrei estes serviços',
          createdAt: '',
          quickReplies: [{ label: 'Faxina', value: 'Faxina' }],
        },
      ],
    });
    const { getByText } = render(<GuestChatWindow onClose={jest.fn()} />);

    fireEvent.press(getByText('Faxina'));

    expect(mockSendGuestMessage).toHaveBeenCalledWith('Faxina');
  });

  it.each([
    ['Entrar', 'Login'],
    ['Criar conta', 'Register'],
  ])(
    'leva para %s e minimiza quando o assistente pede login',
    (label, route) => {
      mockStore = buildStore({ guestRequiresLogin: true });
      const onClose = jest.fn();
      const { getByText } = render(<GuestChatWindow onClose={onClose} />);

      expect(getByText(LOGIN_PROMPT)).toBeTruthy();
      fireEvent.press(getByText(label));

      expect(mockNavigate).toHaveBeenCalledWith(route);
      expect(onClose).toHaveBeenCalledTimes(1);
    },
  );

  it('mostra o erro e reinicia a conversa pelo cabeçalho', () => {
    mockStore = buildStore({ guestError: 'Não foi possível enviar' });
    const { getByText, getByLabelText } = render(
      <GuestChatWindow onClose={jest.fn()} />,
    );

    expect(getByText('Não foi possível enviar')).toBeTruthy();
    fireEvent.press(getByLabelText('Reiniciar conversa'));

    expect(mockClearGuestChat).toHaveBeenCalledTimes(1);
  });

  it('mostra o "digitando" enquanto o assistente responde', () => {
    mockStore = buildStore({ guestLoading: true });
    const { getByTestId } = render(<GuestChatWindow onClose={jest.fn()} />);

    expect(getByTestId('chat-typing-indicator')).toBeTruthy();
  });
});
