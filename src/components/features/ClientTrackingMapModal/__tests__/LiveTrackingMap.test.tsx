import React from 'react';
import { Image } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { Polyline } from 'react-native-svg';
import { LiveTrackingMap } from '../LiveTrackingMap';

jest.mock('@assets/DelBicos_Corujinha2.svg', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: () => <View testID="owl-logo" /> };
});

const destination = { latitude: -23.5, longitude: -47.45 };

const layout = (width: number, height: number) => ({
  nativeEvent: { layout: { width, height, x: 0, y: 0 } },
});

describe('LiveTrackingMap', () => {
  it('deve mostrar só a atribuição antes de medir a área', () => {
    const { getByText, queryByLabelText, UNSAFE_queryAllByType } = render(
      <LiveTrackingMap destination={destination} />,
    );

    expect(getByText('© OpenStreetMap')).toBeTruthy();
    expect(queryByLabelText('Endereço do atendimento')).toBeNull();
    expect(UNSAFE_queryAllByType(Image)).toHaveLength(0);
  });

  it('deve desenhar os blocos e o destino no zoom máximo', () => {
    const { getByText, getByLabelText, queryByLabelText, UNSAFE_getAllByType } =
      render(<LiveTrackingMap destination={destination} />);

    fireEvent(getByText('© OpenStreetMap').parent!, 'layout', layout(400, 300));

    expect(getByLabelText('Endereço do atendimento')).toBeTruthy();
    expect(queryByLabelText('Posição do profissional')).toBeNull();
    const tiles = UNSAFE_getAllByType(Image);
    expect(tiles.length).toBeGreaterThan(0);
    expect(tiles[0].props.source.uri).toMatch(
      /^https:\/\/tile\.openstreetmap\.org\/17\/\d+\/\d+\.png$/,
    );
  });

  it('deve afastar o zoom para caber o profissional e o destino', () => {
    const { getByText, getByLabelText, getByTestId, UNSAFE_getAllByType } =
      render(
        <LiveTrackingMap
          destination={destination}
          professional={{ latitude: -23.6, longitude: -47.3 }}
        />,
      );

    fireEvent(getByText('© OpenStreetMap').parent!, 'layout', layout(400, 300));

    expect(getByLabelText('Posição do profissional')).toBeTruthy();
    expect(getByTestId('owl-logo')).toBeTruthy();
    const zoom = Number(
      /org\/(\d+)\//.exec(UNSAFE_getAllByType(Image)[0].props.source.uri)?.[1],
    );
    expect(zoom).toBeLessThan(17);
  });

  it('deve usar o zoom mínimo para pontos muito distantes', () => {
    const { getByText, UNSAFE_getAllByType } = render(
      <LiveTrackingMap
        destination={{ latitude: 60, longitude: -170 }}
        professional={{ latitude: -60, longitude: 170 }}
      />,
    );

    fireEvent(getByText('© OpenStreetMap').parent!, 'layout', layout(200, 200));

    const uris = UNSAFE_getAllByType(Image).map((t) => t.props.source.uri);
    expect(uris.every((u: string) => u.includes('.org/3/'))).toBe(true);
  });

  it('deve desenhar a rota percorrida e o trecho que falta até o cliente', () => {
    const { getByText, getByTestId, rerender, UNSAFE_getAllByType } = render(
      <LiveTrackingMap
        destination={destination}
        professional={{ latitude: -23.52, longitude: -47.43 }}
      />,
    );
    fireEvent(getByText('© OpenStreetMap').parent!, 'layout', layout(400, 300));
    rerender(
      <LiveTrackingMap
        destination={destination}
        professional={{ latitude: -23.51, longitude: -47.44 }}
      />,
    );

    expect(getByTestId('tracking-route')).toBeTruthy();
    const [remaining, casing, travelled] = UNSAFE_getAllByType(Polyline);
    expect(remaining.props.strokeDasharray).toBe('8 6');
    expect(casing.props.points).toBe(travelled.props.points);
    // Começa na primeira posição recebida e termina no marcador
    expect(String(travelled.props.points).split(' ')).toHaveLength(2);
  });

  it('não deve desenhar rota sem a posição do profissional', () => {
    const { getByText, queryByTestId } = render(
      <LiveTrackingMap destination={destination} />,
    );
    fireEvent(getByText('© OpenStreetMap').parent!, 'layout', layout(400, 300));
    expect(queryByTestId('tracking-route')).toBeNull();
  });
});
