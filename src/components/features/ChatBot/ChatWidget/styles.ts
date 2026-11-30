import { Platform, StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

export const FAB_SIZE = 56;
/** Distância da janela e do botão até a borda direita da tela. */
export const EDGE_GAP = 16;
/**
 * No web, a janela fica mais afastada da borda direita para não ficar sob o
 * botão do VLibras (~50 px fixos na lateral direita, no meio da tela).
 * O botão da corujinha fica no canto de baixo e não colide com ele.
 */
export const WEB_WINDOW_RIGHT = 64;

export const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    fab: {
      position: 'absolute',
      right: EDGE_GAP,
      zIndex: 999,
    },
    fabButton: {
      width: FAB_SIZE,
      height: FAB_SIZE,
      borderRadius: FAB_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      shadowColor: colors.primaryBlack,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 8,
    },
    badge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
      paddingHorizontal: 4,
      backgroundColor: colors.primaryRed,
    },
    badgeText: {
      color: colors.textOnImage,
      fontSize: 11,
      fontFamily: 'Afacad-SemiBold',
    },
    // Balão de apresentação à esquerda da corujinha; o canto reto aponta
    // para o botão, como os balões do chat.
    intro: {
      position: 'absolute',
      right: FAB_SIZE + 12,
      bottom: 4,
      width: 230,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 16,
      borderBottomRightRadius: 4,
      backgroundColor: colors.cardBackground,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderColor,
      shadowColor: colors.primaryBlack,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
    introText: {
      fontSize: 14,
      fontFamily: 'Afacad-Regular',
      color: colors.primaryBlack,
    },
    // Janela pequena no canto, como os chats do LinkedIn e do Facebook:
    // não cobre a tela nem escurece o fundo.
    window: {
      position: 'absolute',
      right: Platform.OS === 'web' ? WEB_WINDOW_RIGHT : EDGE_GAP,
      zIndex: 998,
      borderRadius: 12,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderColor,
      backgroundColor: colors.pageBackground,
      shadowColor: colors.primaryBlack,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 16,
    },
  });
