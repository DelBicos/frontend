import React from 'react';
import { render } from '@testing-library/react-native';
import SiteFooter from '../SiteFooter';
import PageContainer from '../../PageContainer';

describe('SiteFooter', () => {
  it('mostra o aviso de direitos com o ano atual', () => {
    const { getByText } = render(<SiteFooter />);

    expect(
      getByText(
        `© DelBicos - ${new Date().getFullYear()} – Todos os direitos reservados.`,
      ),
    ).toBeTruthy();
  });

  it('aparece no fim das páginas montadas com o PageContainer', () => {
    const { getByText } = render(
      <PageContainer>
        <></>
      </PageContainer>,
    );

    expect(getByText(/Todos os direitos reservados/)).toBeTruthy();
  });
});
