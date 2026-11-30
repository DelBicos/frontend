import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import {
  INTRO_DURATION_MS,
  INTRO_TEXT,
  OwlButton,
} from '../ChatWidget/OwlButton/OwlButton';

const mockMarkIntroShown = jest.fn();
let mockStore: {
  hasHydrated: boolean;
  introShownOn: string | null;
  markIntroShown: jest.Mock;
};

jest.mock('@stores/ChatBot', () => ({
  useChatBotStore: () => mockStore,
}));

jest.mock('@assets/DelBicos_Corujinha2.svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <View testID="owl-logo" /> };
});

// 30/11/2026, 10h no horário local.
const NOW = new Date(2026, 10, 30, 10, 0, 0);
const TODAY = '2026-11-30';

const renderButton = (onPress = jest.fn()) =>
  render(<OwlButton bottomOffset={24} unreadCount={0} onPress={onPress} />);

describe('OwlButton', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW });
    mockMarkIntroShown.mockClear();
    mockStore = {
      hasHydrated: true,
      introShownOn: null,
      markIntroShown: mockMarkIntroShown,
    };
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('deve mostrar o balão no primeiro acesso do dia e registrar o dia', () => {
    const { getByText } = renderButton();

    expect(getByText(INTRO_TEXT)).toBeTruthy();
    expect(mockMarkIntroShown).toHaveBeenCalledWith(TODAY);
  });

  it('deve esconder o balão depois de 5 segundos', () => {
    const { getByText, queryByText } = renderButton();
    expect(getByText(INTRO_TEXT)).toBeTruthy();

    act(() => {
      jest.advanceTimersByTime(INTRO_DURATION_MS + 1000);
    });

    expect(queryByText(INTRO_TEXT)).toBeNull();
  });

  it('não deve mostrar o balão de novo no mesmo dia', () => {
    mockStore.introShownOn = TODAY;
    const { queryByText } = renderButton();

    expect(queryByText(INTRO_TEXT)).toBeNull();
    expect(mockMarkIntroShown).not.toHaveBeenCalled();
  });

  it('deve mostrar o balão quando o último registro é de outro dia', () => {
    mockStore.introShownOn = '2026-11-29';
    const { getByText } = renderButton();

    expect(getByText(INTRO_TEXT)).toBeTruthy();
  });

  it('deve esperar o dia salvo ser lido antes de decidir', () => {
    mockStore.hasHydrated = false;
    const { queryByText } = renderButton();

    expect(queryByText(INTRO_TEXT)).toBeNull();
    expect(mockMarkIntroShown).not.toHaveBeenCalled();
  });

  it('deve abrir o assistente ao tocar no balão', () => {
    const onPress = jest.fn();
    const { getByText } = renderButton(onPress);

    fireEvent.press(getByText(INTRO_TEXT));

    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
