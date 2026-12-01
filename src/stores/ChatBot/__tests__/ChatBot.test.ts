import { backendHttpClient } from '@lib/helpers/httpClient';
import { ChatBotMessage } from '../types';
import { useChatBotStore } from '../ChatBot';

jest.mock('@lib/helpers/httpClient', () => ({
  backendHttpClient: { post: jest.fn() },
}));

const http = backendHttpClient as unknown as Record<string, jest.Mock>;

const userMessage = (id: string, text: string): ChatBotMessage => ({
  id,
  role: 'user',
  text,
  createdAt: '2026-01-01T00:00:00.000Z',
});

beforeEach(() => {
  jest.clearAllMocks();
  useChatBotStore.getState().clearSession();
  useChatBotStore.setState({ hasHydrated: false });
});

describe('ChatBotStore - audio', () => {
  it('envia o blob com o formato real e os cabecalhos da sessao', async () => {
    const audio = new Blob(['a'], { type: 'audio/mpeg' });
    const signal = new AbortController().signal;
    const reply = { transcript: 'quero cortar', session_id: 7, message: 'ok' };
    http.post.mockResolvedValue({ data: reply });

    await expect(
      useChatBotStore.getState().submitVoiceAudio(
        {
          audio,
          mimeType: 'audio/mp4',
          channel: 'mobile',
          timezone: 'America/Sao_Paulo',
          idempotencyKey: 'k1',
          sessionId: 7,
          selectedTime: '14:00',
        },
        signal,
      ),
    ).resolves.toEqual(reply);

    expect(http.post).toHaveBeenCalledWith('/api/voice/commands', audio, {
      headers: {
        'Content-Type': 'audio/mp4',
        Accept: 'application/json',
        'X-Voice-Language': 'pt-BR',
        'X-Voice-Channel': 'voice-mobile',
        'X-Voice-Timezone': 'America/Sao_Paulo',
        'Idempotency-Key': 'k1',
        'X-Voice-Session-Id': '7',
        'X-Voice-Selected-Time': '14:00',
      },
      transformRequest: [expect.any(Function)],
      timeout: 60000,
      signal,
    });
    const transform = http.post.mock.calls[0][2].transformRequest[0] as (
      body: Blob,
    ) => Blob;
    expect(transform(audio)).toBe(audio);
  });

  it('omite sessao e horario quando nao foram escolhidos', async () => {
    const audio = new Blob(['a'], { type: 'audio/mpeg' });
    http.post.mockResolvedValue({ data: { transcript: '' } });

    await useChatBotStore.getState().submitVoiceAudio({
      audio,
      channel: 'web',
      timezone: 'America/Sao_Paulo',
      idempotencyKey: 'k2',
      sessionId: null,
    });

    expect(http.post.mock.calls[0][2].headers).toEqual({
      'Content-Type': 'audio/mpeg',
      Accept: 'application/json',
      'X-Voice-Language': 'pt-BR',
      'X-Voice-Channel': 'voice-web',
      'X-Voice-Timezone': 'America/Sao_Paulo',
      'Idempotency-Key': 'k2',
    });
  });
});

describe('ChatBotStore - sessao local', () => {
  it('acumula mensagens e o estado da conversa', () => {
    const store = useChatBotStore.getState();
    store.setSessionId(4);
    store.addMessage(userMessage('1', 'oi'));
    store.prependMessages([userMessage('0', 'antes')]);
    store.setLoading(true);
    store.setError('falha');
    store.setConversationState('COLETANDO_DATA', {
      selectedDate: '2026-07-05',
    });
    store.setLastSentText('oi');
    store.setRateLimitResetAt(99);
    store.setHasHydrated(true);

    expect(useChatBotStore.getState()).toMatchObject({
      sessionId: 4,
      messages: [userMessage('0', 'antes'), userMessage('1', 'oi')],
      loading: true,
      error: 'falha',
      conversationState: 'COLETANDO_DATA',
      conversationContext: { selectedDate: '2026-07-05' },
      lastSentText: 'oi',
      rateLimitResetAt: 99,
      hasHydrated: true,
    });
  });

  it('resetSession zera o identificador e preserva o historico', () => {
    useChatBotStore.setState({
      sessionId: 4,
      messages: [userMessage('1', 'oi')],
      conversationState: 'INICIO',
      conversationContext: { intent: 'CREATE' },
    });

    useChatBotStore.getState().resetSession();

    expect(useChatBotStore.getState()).toMatchObject({
      sessionId: null,
      conversationState: null,
      conversationContext: null,
      messages: [userMessage('1', 'oi')],
    });
  });

  it('clearSession apaga historico, erro e limite', () => {
    useChatBotStore.setState({
      sessionId: 4,
      messages: [userMessage('1', 'oi')],
      loading: true,
      error: 'x',
      lastSentText: 'oi',
      rateLimitResetAt: 10,
    });

    useChatBotStore.getState().clearSession();

    expect(useChatBotStore.getState()).toMatchObject({
      sessionId: null,
      messages: [],
      loading: false,
      error: null,
      lastSentText: null,
      rateLimitResetAt: null,
    });
  });

  it('registra o dia em que o balão de apresentação apareceu e o mantém após limpar a sessão', () => {
    useChatBotStore.getState().markIntroShown('2026-11-30');
    useChatBotStore.getState().clearSession();

    expect(useChatBotStore.getState().introShownOn).toBe('2026-11-30');
  });
});

describe('ChatBotStore - visitante', () => {
  beforeEach(() => {
    useChatBotStore.getState().clearGuestChat();
  });

  it('envia ao assistente público e guarda a resposta com as opções', async () => {
    http.post.mockResolvedValue({
      data: {
        message: 'Encontrei estes serviços',
        state: 'VISITANTE',
        requires_login: true,
        service_options: ['Faxina', 'Limpeza pós-obra'],
      },
    });

    await useChatBotStore.getState().sendGuestMessage('limpeza');

    expect(http.post).toHaveBeenCalledWith(
      '/api/chat/bot/guest/message',
      expect.objectContaining({ message: 'limpeza' }),
    );
    const state = useChatBotStore.getState();
    expect(state.guestMessages.map((m) => [m.role, m.text])).toEqual([
      ['user', 'limpeza'],
      ['bot', 'Encontrei estes serviços'],
    ]);
    expect(state.guestMessages[1].quickReplies).toEqual([
      { label: 'Faxina', value: 'Faxina' },
      { label: 'Limpeza pós-obra', value: 'Limpeza pós-obra' },
    ]);
    expect(state).toMatchObject({
      guestLoading: false,
      guestError: null,
      guestRequiresLogin: true,
    });
    // A conversa de quem está logado não é tocada.
    expect(state.messages).toEqual([]);
  });

  it('avisa sobre o limite de mensagens (429)', async () => {
    http.post.mockRejectedValue(
      Object.assign(new Error('limit'), {
        isAxiosError: true,
        response: { status: 429 },
      }),
    );

    await useChatBotStore.getState().sendGuestMessage('oi');

    expect(useChatBotStore.getState()).toMatchObject({
      guestLoading: false,
      guestError:
        'Muitas mensagens enviadas. Aguarde um momento antes de continuar.',
    });
  });

  it('mostra erro genérico em outras falhas e limpa a conversa depois', async () => {
    http.post.mockRejectedValue(new Error('rede'));

    await useChatBotStore.getState().sendGuestMessage('oi');
    expect(useChatBotStore.getState().guestError).toBe(
      'Não foi possível enviar a mensagem. Tente novamente.',
    );

    useChatBotStore.getState().clearGuestChat();
    expect(useChatBotStore.getState()).toMatchObject({
      guestMessages: [],
      guestError: null,
      guestRequiresLogin: false,
    });
  });
});

describe('ChatBotStore - abrir o assistente de outra tela', () => {
  const GREETING = 'Em que posso ajudar?';

  beforeEach(() => {
    useChatBotStore.getState().clearGuestChat();
    useChatBotStore.setState({ assistantOpen: false });
  });

  it('abre e fecha a janela', () => {
    useChatBotStore.getState().openAssistant();
    expect(useChatBotStore.getState().assistantOpen).toBe(true);

    useChatBotStore.getState().setAssistantOpen(false);
    expect(useChatBotStore.getState().assistantOpen).toBe(false);
  });

  it('começa a conversa do visitante com a saudação, sem repetir', () => {
    useChatBotStore.getState().openAssistant(GREETING, true);
    useChatBotStore.getState().openAssistant(GREETING, true);

    const { guestMessages, messages, assistantOpen } =
      useChatBotStore.getState();
    expect(assistantOpen).toBe(true);
    expect(guestMessages.map((m) => [m.role, m.text])).toEqual([
      ['bot', GREETING],
    ]);
    expect(messages).toEqual([]);
  });

  it('usa a conversa de quem está logado quando não é visitante', () => {
    useChatBotStore.getState().openAssistant(GREETING);

    const { guestMessages, messages } = useChatBotStore.getState();
    expect(messages.map((m) => m.text)).toEqual([GREETING]);
    expect(guestMessages).toEqual([]);
  });
});
