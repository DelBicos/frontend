import { Platform, StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

/** Botões redondos do rodapé (enviar/gravar e descartar). */
const ROUND_BUTTON_SIZE = 32;

// Mesma linguagem visual do chat entre usuários (ChatThreadPanel):
// fundo da página, cabeçalho em card, balões laranja/azul com um canto reto.
export const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      minHeight: 0,
      backgroundColor: colors.pageBackground,
      overflow: 'hidden',
    },
    // ── Header ────────────────────────────────────────────────────────────
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.divider,
      backgroundColor: colors.cardBackground,
    },
    botText: {
      flex: 1,
      minWidth: 0,
    },
    botName: {
      fontSize: 16,
      fontFamily: 'Afacad-Bold',
      color: colors.primaryBlack,
    },
    botStatus: {
      fontSize: 12,
      fontFamily: 'Afacad-Regular',
      color: colors.textSecondary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    headerActionButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerActionDisabled: {
      opacity: 0.4,
    },
    // ── Messages ──────────────────────────────────────────────────────────
    messagesList: {
      flexGrow: 1,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      paddingHorizontal: 24,
    },
    emptyText: {
      fontSize: 15,
      textAlign: 'center',
      fontFamily: 'Afacad-Regular',
      color: colors.textSecondary,
    },
    bubbleRow: {
      marginVertical: 3,
    },
    bubbleRowUser: {
      alignItems: 'flex-end',
    },
    bubbleRowBot: {
      alignItems: 'flex-start',
    },
    bubble: {
      maxWidth: '78%',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 16,
    },
    bubbleUser: {
      backgroundColor: colors.primaryOrange,
      borderBottomRightRadius: 4,
    },
    bubbleBot: {
      backgroundColor: colors.primaryBlue,
      borderBottomLeftRadius: 4,
    },
    bubbleText: {
      fontSize: 15,
      fontFamily: 'Afacad-Regular',
    },
    bubbleTextUser: {
      color: colors.textOnAccent,
    },
    bubbleTextBot: {
      color: colors.textOnImage,
    },
    bubbleLink: {
      textDecorationLine: 'underline',
      fontFamily: 'Afacad-SemiBold',
    },
    errorBanner: {
      marginHorizontal: 12,
      marginVertical: 4,
      borderRadius: 8,
      padding: 10,
    },
    errorText: {
      fontSize: 13,
      fontFamily: 'Afacad-Regular',
      textAlign: 'center',
    },
    retryText: {
      fontSize: 13,
      fontFamily: 'Afacad-SemiBold',
      marginTop: 4,
      textAlign: 'center',
    },
    hintBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 12,
      marginVertical: 4,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    hintText: {
      flex: 1,
      fontSize: 13,
      fontFamily: 'Afacad-Regular',
    },
    // ── Footer ────────────────────────────────────────────────────────────
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.divider,
      backgroundColor: colors.pageBackground,
    },
    input: {
      flex: 1,
      minHeight: ROUND_BUTTON_SIZE,
      paddingHorizontal: 12,
      paddingVertical: Platform.OS === 'ios' ? 7 : 4,
      borderRadius: 16,
      backgroundColor: colors.inputBackground,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderColor,
      fontSize: 14,
      fontFamily: 'Afacad-Regular',
      color: colors.primaryBlack,
      ...Platform.select({
        web: { outlineStyle: 'none' } as object,
      }),
    },
    // Ocupa o lugar do campo de texto enquanto o áudio é preparado/gravado.
    recordingInfo: {
      flex: 1,
      minHeight: ROUND_BUTTON_SIZE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      borderRadius: 16,
      backgroundColor: colors.inputBackground,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderColor,
    },
    recordingDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primaryRed,
    },
    recordingText: {
      flex: 1,
      fontSize: 14,
      fontFamily: 'Afacad-Regular',
      color: colors.primaryBlack,
    },
    roundButton: {
      width: ROUND_BUTTON_SIZE,
      height: ROUND_BUTTON_SIZE,
      borderRadius: ROUND_BUTTON_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primaryOrange,
    },
    roundButtonDisabled: {
      opacity: 0.5,
    },
  });
