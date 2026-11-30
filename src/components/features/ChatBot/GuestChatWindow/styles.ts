import { StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

export const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    loginPrompt: {
      marginHorizontal: 12,
      marginBottom: 8,
      padding: 12,
      gap: 10,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.borderColor,
    },
    loginText: {
      fontSize: 14,
      fontFamily: 'Afacad-Regular',
      color: colors.primaryBlack,
    },
    loginActions: {
      flexDirection: 'row',
      gap: 8,
    },
    loginButton: {
      flex: 1,
      minHeight: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primaryOrange,
    },
    loginButtonText: {
      fontSize: 14,
      fontFamily: 'Afacad-SemiBold',
      color: colors.textOnAccent,
    },
    registerButton: {
      flex: 1,
      minHeight: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.primaryOrange,
    },
    registerButtonText: {
      fontSize: 14,
      fontFamily: 'Afacad-SemiBold',
      color: colors.primaryBlack,
    },
  });
