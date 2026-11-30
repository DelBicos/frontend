import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { useColors } from '@theme/ThemeProvider';
import OwlLogo from '@assets/DelBicos_Corujinha2.svg';
import { createStyles } from '../styles';

/** Avatar do assistente: a corujinha redonda da DelBicos. */
const AVATAR_SIZE = 36;

interface ChatHeaderProps {
  /** Limpa todas as mensagens e reinicia a sessão. */
  onClear: () => void;
  /** Impede reinício enquanto outra ação está em andamento. */
  restartDisabled?: boolean;
  /** Fecha ou minimiza o painel atual. */
  onClose?: () => void;
  /** Rótulo da ação de saída, lido pelos leitores de tela. */
  closeLabel?: 'Fechar' | 'Minimizar';
}

/**
 * Cabeçalho do chatbot no mesmo formato do chat entre usuários:
 * avatar, nome, status e ações compactas (reiniciar e fechar/minimizar).
 */
export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onClear,
  restartDisabled = false,
  onClose,
  closeLabel = 'Fechar',
}) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.header}>
      <View accessible={false} importantForAccessibility="no-hide-descendants">
        <OwlLogo width={AVATAR_SIZE} height={AVATAR_SIZE} />
      </View>

      <View style={styles.botText}>
        <Text
          style={styles.botName}
          numberOfLines={1}
          accessibilityRole="header">
          Assistente DelBicos
        </Text>
        <Text style={styles.botStatus} numberOfLines={1}>
          online agora
        </Text>
      </View>

      <View style={styles.headerActions}>
        <TouchableOpacity
          onPress={onClear}
          style={[
            styles.headerActionButton,
            restartDisabled && styles.headerActionDisabled,
          ]}
          disabled={restartDisabled}
          // 32 px + 6 px de cada lado = 44 px de área de toque.
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel="Reiniciar conversa"
          accessibilityHint="Apaga o andamento atual e inicia uma nova conversa"
          accessibilityState={{ disabled: restartDisabled }}>
          <FontAwesome name="refresh" size={16} color={colors.textSecondary} />
        </TouchableOpacity>

        {onClose && (
          <TouchableOpacity
            onPress={onClose}
            style={styles.headerActionButton}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel={`${closeLabel} chat`}
            accessibilityHint={
              closeLabel === 'Minimizar'
                ? 'Fecha a janela sem apagar a conversa'
                : 'Sai da tela do assistente'
            }>
            <FontAwesome
              name={closeLabel === 'Minimizar' ? 'minus' : 'times'}
              size={16}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
