import React, { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useColors } from '@theme/ThemeProvider';
import { useUserStore } from '@stores/User';
import { useChatBotStore } from '@stores/ChatBot';
import { DOCS_URL } from '@config/varEnvs';
import { useBreakpoint } from '@lib/hooks/useBreakpoint';
import { normalizeSearchText } from '@lib/hooks/useServiceSearch';
import AccordionItem from '@components/ui/AccordionItem';
import Chip, { ChipGroup } from '@components/ui/Chip';
import SearchField from '@components/ui/SearchField';
import PageContainer, { PageHeader } from '@components/layout/PageContainer';
import { FAQ_TOPICS } from './faqData';
import { createStyles } from './styles';

/** Primeira mensagem do assistente quando aberto pela Central de Ajuda. */
export const ASSISTANT_GREETING =
  'Em que posso ajudar? Eu sei tudo sobre o site, pode contar comigo!';

function HelpScreen() {
  const colors = useColors();
  const navigation = useNavigation();
  const user = useUserStore((s) => s.user);
  const { openAssistant } = useChatBotStore();
  const { isCompact } = useBreakpoint();
  const styles = useMemo(
    () => createStyles(colors, isCompact),
    [colors, isCompact],
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [topicId, setTopicId] = useState<string | null>(null);

  const term = normalizeSearchText(searchTerm);

  const topics = useMemo(
    () =>
      FAQ_TOPICS.filter((topic) => !topicId || topic.id === topicId)
        .map((topic) => ({
          ...topic,
          questions: term
            ? topic.questions.filter((item) =>
                normalizeSearchText(`${item.q} ${item.a}`).includes(term),
              )
            : topic.questions,
        }))
        .filter((topic) => topic.questions.length > 0),
    [term, topicId],
  );

  const resultCount = topics.reduce((sum, t) => sum + t.questions.length, 0);

  const openDocs = () => {
    // No web, abre em outra aba para a pessoa não sair da Central de Ajuda.
    if (Platform.OS === 'web') window.open(DOCS_URL, '_blank', 'noopener');
    else void Linking.openURL(DOCS_URL);
  };

  // Abre a janela da corujinha (visitante ou logado) já com a saudação.
  const talkToAssistant = () => openAssistant(ASSISTANT_GREETING, !user);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="FAQ"
        title="Central de Ajuda"
        subtitle="Respostas rápidas sobre agendamentos, pagamentos, sua conta e como oferecer seus serviços.">
        <SearchField
          value={searchTerm}
          onChangeText={setSearchTerm}
          placeholder="Sobre o que você precisa de ajuda?"
          accessibilityLabel="Buscar nas perguntas frequentes"
        />
      </PageHeader>

      <ChipGroup
        accessibilityLabel="Filtrar por assunto"
        style={styles.chipsGroup}>
        <Chip
          label="Todos"
          selected={topicId == null}
          onPress={() => setTopicId(null)}
        />
        {FAQ_TOPICS.map((topic) => (
          <Chip
            key={topic.id}
            label={topic.title}
            icon={topic.icon}
            selected={topicId === topic.id}
            onPress={() =>
              setTopicId((current) => (current === topic.id ? null : topic.id))
            }
          />
        ))}
      </ChipGroup>

      {term ? (
        <Text style={styles.resultCount} accessibilityLiveRegion="polite">
          {resultCount === 0
            ? `Nenhuma pergunta encontrada para “${searchTerm.trim()}”`
            : `${resultCount} ${resultCount === 1 ? 'resposta encontrada' : 'respostas encontradas'}`}
        </Text>
      ) : null}

      {topics.map((topic) => (
        <View key={topic.id} style={styles.topic}>
          <View style={styles.topicHeader}>
            <View style={styles.topicIcon}>
              <FontAwesome
                name={topic.icon}
                size={18}
                color={colors.textOnAccent}
              />
            </View>
            <Text
              style={styles.topicTitle}
              accessibilityRole="header"
              {...({ 'aria-level': 2 } as object)}>
              {topic.title}
            </Text>
          </View>
          {topic.questions.map((item) => (
            // A chave muda com a busca para abrir as respostas encontradas.
            <AccordionItem
              key={`${item.id}-${term ? 'open' : 'closed'}`}
              title={item.q}
              defaultOpen={!!term}>
              {item.a}
            </AccordionItem>
          ))}
        </View>
      ))}

      <View style={styles.moreHelp}>
        <Text
          style={styles.moreHelpTitle}
          accessibilityRole="header"
          {...({ 'aria-level': 2 } as object)}>
          Não encontrou o que precisava?
        </Text>
        <View style={styles.moreHelpButtons}>
          <Pressable
            onPress={openDocs}
            style={({ pressed }) => [
              styles.moreHelpButton,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="link"
            accessibilityHint="Abre docs.delbicos.com.br em outra aba">
            <FontAwesome name="book" size={32} color={colors.primaryOrange} />
            <View style={styles.moreHelpTexts}>
              <Text style={styles.moreHelpButtonTitle}>
                Consulte nossa documentação oficial
              </Text>
              <Text style={styles.moreHelpButtonText}>
                Guias passo a passo para clientes e profissionais.
              </Text>
            </View>
          </Pressable>
          <Pressable
            onPress={talkToAssistant}
            style={({ pressed }) => [
              styles.moreHelpButton,
              pressed && { opacity: 0.8 },
            ]}
            accessibilityRole="button"
            accessibilityHint="Abre a conversa com o assistente virtual">
            <FontAwesome
              name="comments-o"
              size={32}
              color={colors.primaryOrange}
            />
            <View style={styles.moreHelpTexts}>
              <Text style={styles.moreHelpButtonTitle}>
                Converse com o nosso chatbot
              </Text>
              <Text style={styles.moreHelpButtonText}>
                Ele tira dúvidas sobre o site e ajuda a agendar.
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={() => navigation.navigate('Terms')}
        style={({ pressed }) => [styles.termsLink, pressed && { opacity: 0.7 }]}
        accessibilityRole="link">
        <Text style={styles.termsLinkText}>
          Ver os termos de uso e a política de cancelamento completa
        </Text>
      </Pressable>
    </PageContainer>
  );
}

export default HelpScreen;
