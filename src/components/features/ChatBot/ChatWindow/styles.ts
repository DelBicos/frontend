import { Platform, StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

/** Botões redondos do rodapé (enviar/gravar e descartar). */
const ROUND_BUTTON_SIZE = 32;

export const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      // Fallback while the gradient mounts; the gradient covers it.
      backgroundColor: colors.chat.backgroundMid,
      borderWidth: 1,
      borderColor: colors.chat.glassBorder,
      overflow: 'hidden',
    },
    // ── Header ────────────────────────────────────────────────────────────
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 12,
    },
    headerMobile: {
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: 8,
      paddingTop: 10,
      paddingBottom: 10,
    },
    headerDivider: {
      height: 1,
      marginHorizontal: 16,
      backgroundColor: colors.chat.glassBorder,
    },
    botInfo: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      flexShrink: 1,
      minWidth: 0,
    },
    botAvatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.chat.accent,
    },
    botText: {
      flex: 1,
      minWidth: 0,
    },
    botName: {
      fontSize: 14,
      lineHeight: 18,
      fontFamily: 'CenturyGothic-Bold',
      color: colors.chat.textPrimary,
    },
    botStatus: {
      fontSize: 11,
      lineHeight: 15,
      fontFamily: 'CenturyGothic-Regular',
      color: colors.chat.textSecondary,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    headerActionsMobile: {
      justifyContent: 'flex-end',
    },
    headerActionButton: {
      minHeight: 44,
      paddingHorizontal: 13,
      borderRadius: 22,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    restartButton: {
      borderWidth: 1,
      borderColor: colors.chat.accentText,
    },
    headerActionDisabled: {
      opacity: 0.45,
    },
    restartText: {
      color: colors.chat.accentText,
      fontFamily: 'CenturyGothic-Bold',
      fontSize: 13,
    },
    closeButton: {
      backgroundColor: colors.chat.glassFill,
      borderWidth: 1,
      borderColor: colors.chat.glassBorder,
    },
    closeText: {
      color: colors.chat.textPrimary,
      fontFamily: 'CenturyGothic-Bold',
      fontSize: 13,
    },
    // ── Messages ──────────────────────────────────────────────────────────
    messagesList: {
      paddingTop: 16,
      paddingBottom: 8,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 60,
      gap: 12,
      paddingHorizontal: 32,
    },
    emptyText: {
      fontSize: 14,
      lineHeight: 21,
      textAlign: 'center',
      fontFamily: 'CenturyGothic-Regular',
      color: colors.chat.textSecondary,
    },
    bubbleRow: {
      marginVertical: 4,
    },
    // User messages start ~24 px in and run to the 16 px gutter on the right.
    bubbleRowUser: {
      alignItems: 'flex-end',
      paddingLeft: 24,
      paddingRight: 16,
    },
    bubbleRowBot: {
      alignItems: 'flex-start',
      paddingLeft: 16,
      paddingRight: 24,
    },
    bubble: {
      maxWidth: '100%' as const,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 14,
    },
    bubbleUser: {
      backgroundColor: colors.chat.accent,
    },
    bubbleBot: {
      backgroundColor: colors.chat.surface,
      borderWidth: 1,
      borderColor: colors.chat.glassBorder,
    },
    bubbleText: {
      fontSize: 15,
      lineHeight: 21,
      fontFamily: 'CenturyGothic-Regular',
    },
    bubbleTextUser: {
      color: colors.chat.textOnAccent,
    },
    bubbleTextBot: {
      color: colors.chat.textPrimary,
    },
    errorBanner: {
      marginHorizontal: 12,
      marginVertical: 4,
      borderRadius: 8,
      padding: 10,
    },
    errorText: {
      fontSize: 13,
      lineHeight: 18,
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
      lineHeight: 18,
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
