import React from 'react';
import { Linking } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import HelpScreen, { ASSISTANT_GREETING } from '../HelpScreen';
import { useUserStore } from '@stores/User';
import { useChatBotStore } from '@stores/ChatBot';

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('@config/varEnvs', () => ({
  ...jest.requireActual('@config/varEnvs'),
  DOCS_URL: 'https://docs.exemplo.test',
}));

describe('HelpScreen - Não encontrou o que precisava?', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useUserStore.setState({ user: null });
    useChatBotStore.getState().clearGuestChat();
    useChatBotStore.setState({ assistantOpen: false, messages: [] });
  });

  it('mostra a seção com os dois botões', () => {
    const { getByText } = render(<HelpScreen />);

    expect(getByText('Não encontrou o que precisava?')).toBeTruthy();
    expect(getByText('Consulte nossa documentação oficial')).toBeTruthy();
    expect(getByText('Converse com o nosso chatbot')).toBeTruthy();
  });

  it('abre a documentação oficial', () => {
    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValue(undefined as never);
    const { getByText } = render(<HelpScreen />);

    fireEvent.press(getByText('Consulte nossa documentação oficial'));

    expect(openURL).toHaveBeenCalledWith('https://docs.exemplo.test');
    openURL.mockRestore();
  });

  it('abre o chatbot do visitante já com a saudação', () => {
    const { getByText } = render(<HelpScreen />);

    fireEvent.press(getByText('Converse com o nosso chatbot'));

    const { assistantOpen, guestMessages, messages } =
      useChatBotStore.getState();
    expect(assistantOpen).toBe(true);
    expect(guestMessages.map((m) => [m.role, m.text])).toEqual([
      ['bot', ASSISTANT_GREETING],
    ]);
    expect(messages).toEqual([]);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('usa a conversa de quem está logado', () => {
    useUserStore.setState({
      user: { id: 1 } as ReturnType<typeof useUserStore.getState>['user'],
    });
    const { getByText } = render(<HelpScreen />);

    fireEvent.press(getByText('Converse com o nosso chatbot'));

    expect(useChatBotStore.getState().messages.map((m) => m.text)).toEqual([
      ASSISTANT_GREETING,
    ]);
  });
});
