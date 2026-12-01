import { StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

import { webStyle } from '@utils/webStyle';
export const createStyles = (colors: ColorsType, isCompact: boolean) =>
  StyleSheet.create({
    chipsGroup: {
      marginBottom: isCompact ? 24 : 32,
    },
    resultCount: {
      fontFamily: 'Afacad-SemiBold',
      fontSize: 17,
      color: colors.textSecondary,
      marginBottom: 16,
    },
    topic: {
      marginBottom: isCompact ? 28 : 36,
    },
    topicHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 14,
    },
    termsLink: {
      alignSelf: 'flex-start',
      minHeight: 44,
      justifyContent: 'center',
      marginTop: 16,
    },
    termsLinkText: {
      fontFamily: 'Afacad-SemiBold',
      fontSize: 16,
      color: colors.primaryBlack,
      textDecorationLine: 'underline',
    },
    topicIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primaryOrange,
    },
    topicTitle: {
      flex: 1,
      fontFamily: 'Afacad-Bold',
      fontSize: isCompact ? 21 : 24,
      lineHeight: isCompact ? 26 : 30,
      color: colors.primaryBlack,
    },

    // --- Contato ---
    moreHelp: {
      marginTop: 32,
      gap: 16,
    },
    moreHelpTitle: {
      fontFamily: 'Afacad-Bold',
      fontSize: 22,
      color: colors.primaryBlack,
    },
    moreHelpButtons: {
      flexDirection: isCompact ? 'column' : 'row',
      gap: 16,
    },
    // Botões grandes e retangulares, com ícone de uma cor só.
    moreHelpButton: {
      flex: isCompact ? undefined : 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 18,
      minHeight: 96,
      padding: isCompact ? 20 : 24,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.borderColor,
      ...webStyle({ cursor: 'pointer' }),
    },
    moreHelpTexts: {
      flex: 1,
      gap: 4,
    },
    moreHelpButtonTitle: {
      fontFamily: 'Afacad-Bold',
      fontSize: 19,
      color: colors.primaryBlack,
    },
    moreHelpButtonText: {
      fontFamily: 'Afacad-Regular',
      fontSize: 15,
      lineHeight: 21,
      color: colors.textSecondary,
    },
  });
