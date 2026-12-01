import React, { useEffect, useMemo, useState } from 'react';
import { Image, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Polyline } from 'react-native-svg';
import OwlLogo from '@assets/DelBicos_Corujinha2.svg';
import { useColors } from '@theme/ThemeProvider';
import { ColorsType } from '@theme/types';
import lightScheme from '@theme/light';
import { MapPoint, useAnimatedPoint } from './useAnimatedPoint';

/**
 * Mapa ao vivo com os blocos do OpenStreetMap (sem chave de API).
 * Mostra o destino (casa do cliente) e, quando houver, a posição atual do
 * profissional; o enquadramento se ajusta para os dois pontos caberem na tela.
 * O profissional desliza até cada posição nova em vez de saltar, deixando a
 * rota percorrida em verde; o trecho que falta até o cliente fica tracejado.
 */
type Point = MapPoint;

interface LiveTrackingMapProps {
  destination: Point;
  professional?: Point | null;
  /** Faixas cobertas por cartões sobre o mapa; os pontos ficam fora delas. */
  insets?: { top?: number; bottom?: number };
}

const TILE_SIZE = 256;
const MAX_ZOOM = 17;
const MIN_ZOOM = 3;
const TILE_URL = 'https://tile.openstreetmap.org';
/** Duração do deslize do profissional até a posição recebida. */
const MOVE_ANIMATION_MS = 1500;
/** Quantas posições recebidas a rota percorrida guarda. */
const MAX_TRAIL_POINTS = 200;
/**
 * Os blocos do OpenStreetMap são sempre claros: rota e marcadores usam a paleta
 * clara do tema em qualquer modo para manter o contraste (no tema escuro o
 * "branco" vira quase preto e o verde fica claro demais sobre o mapa).
 */
const MAP_COLORS = lightScheme;
/** Diâmetro do marcador da corujinha (profissional). */
const OWL_SIZE = 44;
/** Altura do alfinete do cliente; a ponta fica sobre o endereço. */
const PIN_SIZE = 44;

/** Projeção Web Mercator: coordenada geográfica para pixels no zoom informado. */
function toPixel({ latitude, longitude }: Point, zoom: number) {
  const scale = TILE_SIZE * 2 ** zoom;
  const latRad = (latitude * Math.PI) / 180;
  return {
    x: ((longitude + 180) / 360) * scale,
    y:
      ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
      scale,
  };
}

/** Maior zoom em que os pontos cabem em 70% da área visível. */
function fitZoom(points: Point[], width: number, height: number) {
  for (let zoom = MAX_ZOOM; zoom > MIN_ZOOM; zoom--) {
    const px = points.map((p) => toPixel(p, zoom));
    const spanX =
      Math.max(...px.map((p) => p.x)) - Math.min(...px.map((p) => p.x));
    const spanY =
      Math.max(...px.map((p) => p.y)) - Math.min(...px.map((p) => p.y));
    if (spanX <= width * 0.7 && spanY <= height * 0.7) return zoom;
  }
  return MIN_ZOOM;
}

export function LiveTrackingMap({
  destination,
  professional,
  insets,
}: LiveTrackingMapProps) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const animatedProfessional = useAnimatedPoint(
    professional,
    MOVE_ANIMATION_MS,
  );
  const [trail, setTrail] = useState<Point[]>([]);
  const professionalLat = professional?.latitude;
  const professionalLng = professional?.longitude;

  // Guarda cada posição recebida para desenhar o caminho já percorrido
  useEffect(() => {
    if (professionalLat === undefined || professionalLng === undefined) return;
    setTrail((current) => {
      const last = current[current.length - 1];
      if (
        last?.latitude === professionalLat &&
        last?.longitude === professionalLng
      ) {
        return current;
      }
      const next = [
        ...current,
        { latitude: professionalLat, longitude: professionalLng },
      ];
      return next.slice(-MAX_TRAIL_POINTS);
    });
  }, [professionalLat, professionalLng]);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  const insetTop = insets?.top ?? 0;
  const insetBottom = insets?.bottom ?? 0;

  const view = useMemo(() => {
    if (!size.width || !size.height) return null;
    // Enquadra na faixa livre entre os cartões (ou no mapa todo, se não sobrar)
    const freeHeight = size.height - insetTop - insetBottom;
    const bandTop = freeHeight > 0 ? insetTop : 0;
    const bandHeight = freeHeight > 0 ? freeHeight : size.height;
    // O início da rota também entra no enquadramento
    const points = professional
      ? [destination, professional, ...trail.slice(0, 1)]
      : [destination];
    const zoom = fitZoom(points, size.width, bandHeight);
    const px = points.map((p) => toPixel(p, zoom));
    // Centro da caixa que contém os pontos, no meio da faixa livre
    const xs = px.map((p) => p.x);
    const ys = px.map((p) => p.y);
    const center = {
      x: (Math.min(...xs) + Math.max(...xs)) / 2,
      y: (Math.min(...ys) + Math.max(...ys)) / 2,
    };
    const left = center.x - size.width / 2;
    const top = center.y - (bandTop + bandHeight / 2);
    const max = 2 ** zoom;
    const tiles: { key: string; uri: string; x: number; y: number }[] = [];
    for (
      let tx = Math.floor(left / TILE_SIZE);
      tx <= Math.floor((left + size.width) / TILE_SIZE);
      tx++
    ) {
      for (
        let ty = Math.floor(top / TILE_SIZE);
        ty <= Math.floor((top + size.height) / TILE_SIZE);
        ty++
      ) {
        if (ty < 0 || ty >= max) continue;
        const wrappedX = ((tx % max) + max) % max;
        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          uri: `${TILE_URL}/${zoom}/${wrappedX}/${ty}.png`,
          x: tx * TILE_SIZE - left,
          y: ty * TILE_SIZE - top,
        });
      }
    }
    const place = (p: Point) => {
      const pixel = toPixel(p, zoom);
      return { x: pixel.x - left, y: pixel.y - top };
    };
    return { tiles, place, destination: place(destination) };
  }, [size, destination, professional, trail, insetTop, insetBottom]);

  // O enquadramento segue a posição recebida; só o marcador anda animado
  const professionalPixel =
    view && animatedProfessional ? view.place(animatedProfessional) : null;

  // Percorrido: posições recebidas até onde o marcador está agora
  const travelled =
    view && professionalPixel
      ? [...trail.slice(0, -1).map(view.place), professionalPixel]
      : [];
  const toSvg = (pixels: { x: number; y: number }[]) =>
    pixels.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <View style={styles.container} onLayout={onLayout}>
      {view?.tiles.map((tile) => (
        <Image
          key={tile.key}
          source={{ uri: tile.uri }}
          style={[styles.tile, { left: tile.x, top: tile.y }]}
        />
      ))}
      {view && professionalPixel ? (
        <Svg
          width={size.width}
          height={size.height}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
          testID="tracking-route">
          {/* Falta: do profissional até o cliente, tracejado */}
          <Polyline
            points={toSvg([professionalPixel, view.destination])}
            fill="none"
            stroke={MAP_COLORS.primaryGreen}
            strokeWidth={3}
            strokeDasharray="8 6"
            strokeLinecap="round"
          />
          {/* Contorno branco para a rota se destacar sobre os blocos */}
          <Polyline
            points={toSvg(travelled)}
            fill="none"
            stroke={MAP_COLORS.primaryWhite}
            strokeWidth={9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Polyline
            points={toSvg(travelled)}
            fill="none"
            stroke={MAP_COLORS.primaryGreen}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      ) : null}
      {view ? (
        <View
          style={[
            styles.pin,
            {
              left: view.destination.x - PIN_SIZE / 2,
              top: view.destination.y - PIN_SIZE,
            },
          ]}
          accessibilityLabel="Endereço do atendimento">
          <Ionicons
            name="location"
            size={PIN_SIZE}
            color={MAP_COLORS.primaryOrange}
          />
        </View>
      ) : null}
      {professionalPixel ? (
        <View
          style={[
            styles.owl,
            {
              left: professionalPixel.x - OWL_SIZE / 2,
              top: professionalPixel.y - OWL_SIZE / 2,
            },
          ]}
          accessibilityLabel="Posição do profissional">
          <OwlLogo width={OWL_SIZE - 8} height={OWL_SIZE - 8} />
        </View>
      ) : null}
      {/* Exigência da licença dos blocos do OpenStreetMap. */}
      <Text style={styles.attribution}>© OpenStreetMap</Text>
    </View>
  );
}

const createStyles = (colors: ColorsType) =>
  StyleSheet.create({
    container: {
      ...StyleSheet.absoluteFillObject,
      overflow: 'hidden',
      backgroundColor: colors.backgroundElevated,
    },
    tile: {
      position: 'absolute',
      width: TILE_SIZE,
      height: TILE_SIZE,
    },
    pin: {
      position: 'absolute',
      width: PIN_SIZE,
      height: PIN_SIZE,
    },
    owl: {
      position: 'absolute',
      width: OWL_SIZE,
      height: OWL_SIZE,
      borderRadius: OWL_SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: MAP_COLORS.primaryWhite,
      borderWidth: 3,
      borderColor: MAP_COLORS.primaryGreen,
    },
    attribution: {
      position: 'absolute',
      right: 4,
      bottom: 4,
      fontSize: 10,
      paddingHorizontal: 4,
      color: colors.primaryBlack,
      backgroundColor: colors.primaryWhite,
    },
  });
