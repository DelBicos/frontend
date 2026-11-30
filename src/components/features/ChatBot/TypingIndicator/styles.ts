import { StyleSheet } from 'react-native';
import { ColorsType } from '@theme/types';

const DOT_SIZE = 6;

export const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    container: {
      alignItems: 'flex-start',
      paddingHorizontal: 12,
      marginVertical: 6,
      gap: 4,
    },
    // Mesmo formato do balão do assistente: azul, canto inferior esquerdo reto.
    bubble: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      width: 56,
      height: 30,
      borderRadius: 16,
      borderBottomLeftRadius: 4,
      backgroundColor: colors.primaryBlue,
      gap: 6,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: colors.textOnImage,
    },
    caption: {
      fontSize: 12,
      fontFamily: 'Afacad-Regular',
      color: colors.textSecondary,
      alignSelf: 'stretch',
    },
  });
