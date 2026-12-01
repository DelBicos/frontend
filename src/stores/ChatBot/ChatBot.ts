import { create } from 'zustand';
import { persist, createJSONStorage } from 'expo-zustand-persist';
import { isAxiosError } from 'axios';
import { backendHttpClient } from '@lib/helpers/httpClient';
import { getClientTimezone } from '@lib/helpers/datetime';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { localId } from '@utils/chatSession';
import {
  ChatBotStore,
  ChatBotMessage,
  ChatBotState,
  ChatBotContext,
  VoiceCommandResponse,
  GuestMessageResponse,
} from './types';

/** O backend pode fazer duas tentativas de transcricao em ate 45 s. */
const VOICE_TIMEOUT_MS = 60_000;

const GUEST_ERROR = 'Não foi possível enviar a mensagem. Tente novamente.';
const GUEST_RATE_LIMIT_ERROR =
  'Muitas mensagens enviadas. Aguarde um momento antes de continuar.';

export const useChatBotStore = create<ChatBotStore>()(
  persist(
    (set) => ({
      submitVoiceAudio: async (input, signal) => {
        const { data } = await backendHttpClient.post<VoiceCommandResponse>(
          '/api/voice/commands',
          input.audio,
          {
            headers: {
              // O Blob criado por fetch(file://...) no Android pode rotular um
              // M4A/AAC como audio/mpeg; o gravador conhece o formato real.
              'Content-Type': input.mimeType || input.audio.type,
              Accept: 'application/json',
              'X-Voice-Language': 'pt-BR',
              'X-Voice-Channel': `voice-${input.channel}`,
              'X-Voice-Timezone': input.timezone,
              'Idempotency-Key': input.idempotencyKey,
              ...(input.sessionId
                ? { 'X-Voice-Session-Id': String(input.sessionId) }
                : {}),
              ...(input.selectedTime
                ? { 'X-Voice-Selected-Time': input.selectedTime }
                : {}),
            },
            // Impede que o cliente converta o Blob para JSON antes do envio.
            transformRequest: [(body) => body],
            timeout: VOICE_TIMEOUT_MS,
            signal,
          },
        );
        return data;
      },

      sessionId: null,
      messages: [],
      loading: false,
      error: null,
      conversationState: null,
      conversationContext: null,
      lastSentText: null,
      rateLimitResetAt: null,
      hasHydrated: false,
      introShownOn: null,

      setSessionId: (id: number) => set({ sessionId: id }),

      addMessage: (message: ChatBotMessage) =>
        set((state) => ({ messages: [...state.messages, message] })),

      prependMessages: (messages: ChatBotMessage[]) =>
        set((state) => ({ messages: [...messages, ...state.messages] })),

      setLoading: (loading: boolean) => set({ loading }),

      setError: (error: string | null) => set({ error }),

      setConversationState: (
        conversationState: ChatBotState,
        conversationContext: ChatBotContext,
      ) => set({ conversationState, conversationContext }),

      setLastSentText: (text: string | null) => set({ lastSentText: text }),

      setRateLimitResetAt: (ts: number | null) => set({ rateLimitResetAt: ts }),

      setHasHydrated: (hasHydrated: boolean) => set({ hasHydrated }),

      markIntroShown: (day: string) => set({ introShownOn: day }),

      assistantOpen: false,

      setAssistantOpen: (open: boolean) => set({ assistantOpen: open }),

      openAssistant: (greeting?: string, isGuest = false) =>
        set((state) => {
          if (!greeting) return { assistantOpen: true };
          const list = isGuest ? state.guestMessages : state.messages;
          if (list[list.length - 1]?.text === greeting) {
            return { assistantOpen: true };
          }
          const message: ChatBotMessage = {
            id: localId(),
            role: 'bot',
            text: greeting,
            createdAt: new Date().toISOString(),
          };
          return isGuest
            ? { assistantOpen: true, guestMessages: [...list, message] }
            : { assistantOpen: true, messages: [...list, message] };
        }),

      guestMessages: [],
      guestLoading: false,
      guestError: null,
      guestRequiresLogin: false,

      sendGuestMessage: async (text: string) => {
        const userMessage: ChatBotMessage = {
          id: localId(),
          role: 'user',
          text,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          guestMessages: [...state.guestMessages, userMessage],
          guestLoading: true,
          guestError: null,
          guestRequiresLogin: false,
        }));

        try {
          const { data } = await backendHttpClient.post<GuestMessageResponse>(
            '/api/chat/bot/guest/message',
            { message: text, timezone: getClientTimezone() },
          );
          const botMessage: ChatBotMessage = {
            id: localId(),
            role: 'bot',
            text: data.message,
            createdAt: new Date().toISOString(),
            quickReplies: data.service_options.map((title) => ({
              label: title,
              value: title,
            })),
          };
          set((state) => ({
            guestMessages: [...state.guestMessages, botMessage],
            guestRequiresLogin: data.requires_login,
          }));
        } catch (error) {
          set({
            guestError:
              isAxiosError(error) && error.response?.status === 429
                ? GUEST_RATE_LIMIT_ERROR
                : GUEST_ERROR,
          });
        } finally {
          set({ guestLoading: false });
        }
      },

      clearGuestChat: () =>
        set({
          guestMessages: [],
          guestLoading: false,
          guestError: null,
          guestRequiresLogin: false,
        }),

      /** Zera sessionId e state sem apagar o histórico de mensagens. */
      resetSession: () =>
        set({
          sessionId: null,
          conversationState: null,
          conversationContext: null,
        }),

      clearSession: () =>
        set({
          sessionId: null,
          messages: [],
          loading: false,
          error: null,
          conversationState: null,
          conversationContext: null,
          lastSentText: null,
          rateLimitResetAt: null,
        }),
    }),
    {
      name: 'chatbot-session',
      storage: createJSONStorage(() => AsyncStorage),
      // A restauração HTTP só pode começar depois que o sessionId salvo
      // tiver sido mesclado ao store. O callback também roda quando a leitura
      // do armazenamento falha, mantendo o chat utilizável sem persistência.
      onRehydrateStorage: (state) => () => state.setHasHydrated(true),
      // Persiste apenas o sessionId (histórico e estado são restaurados via
      // API) e o dia em que o balão de apresentação já apareceu.
      // A tipagem do persist exige o estado completo; só esses campos são gravados.
      partialize: (state) =>
        ({
          sessionId: state.sessionId,
          introShownOn: state.introShownOn,
        }) as unknown as ChatBotStore,
    },
  ),
);
