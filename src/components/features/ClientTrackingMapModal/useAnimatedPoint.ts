import { useEffect, useRef, useState } from 'react';

export interface MapPoint {
  latitude: number;
  longitude: number;
}

/**
 * Desliza um ponto do mapa até a nova coordenada em vez de saltar.
 * O app do profissional envia a posição a cada ~4 s; entre um envio e outro
 * o marcador anda suavemente (desacelerando no fim). Uma posição nova no meio
 * da animação parte de onde o marcador está agora.
 */
export function useAnimatedPoint(
  target: MapPoint | null | undefined,
  durationMs: number,
) {
  const [point, setPoint] = useState<MapPoint | null>(target ?? null);
  const currentRef = useRef<MapPoint | null>(target ?? null);
  const latitude = target?.latitude;
  const longitude = target?.longitude;

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) {
      currentRef.current = null;
      setPoint(null);
      return;
    }
    const from = currentRef.current;
    if (!from || durationMs <= 0) {
      currentRef.current = { latitude, longitude };
      setPoint(currentRef.current);
      return;
    }
    const start = Date.now();
    let frame = 0;
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / durationMs);
      const eased = t * (2 - t);
      currentRef.current = {
        latitude: from.latitude + (latitude - from.latitude) * eased,
        longitude: from.longitude + (longitude - from.longitude) * eased,
      };
      setPoint(currentRef.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [latitude, longitude, durationMs]);

  return point;
}
