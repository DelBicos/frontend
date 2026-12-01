import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useColors } from '@theme/ThemeProvider';

/** Rodapé com o aviso de direitos autorais, no fim de cada página. */
function SiteFooter() {
  const colors = useColors();

  return (
    <Text style={[styles.footer, { color: colors.textTertiary }]}>
      © DelBicos - {new Date().getFullYear()} – Todos os direitos reservados.
    </Text>
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: 20,
    marginTop: 8,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Afacad-Regular',
  },
});

export default SiteFooter;
