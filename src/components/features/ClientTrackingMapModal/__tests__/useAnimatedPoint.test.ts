import { act, renderHook } from '@testing-library/react-native';
import { MapPoint, useAnimatedPoint } from '../useAnimatedPoint';

const a = { latitude: -23.5, longitude: -47.4 };
const b = { latitude: -23.6, longitude: -47.6 };

describe('useAnimatedPoint', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const setup = (target: MapPoint | null) =>
    renderHook<MapPoint | null, { t: MapPoint | null }>(
      ({ t }) => useAnimatedPoint(t, 1000),
      { initialProps: { t: target } },
    );

  it('deve mostrar a primeira posição sem animar', () => {
    const { result } = setup(a);
    expect(result.current).toEqual(a);
  });

  it('deve deslizar até a nova posição em vez de saltar', () => {
    const { result, rerender } = setup(a);
    rerender({ t: b });

    act(() => jest.advanceTimersByTime(500));
    const mid = result.current!;
    expect(mid.latitude).toBeLessThan(a.latitude);
    expect(mid.latitude).toBeGreaterThan(b.latitude);

    act(() => jest.advanceTimersByTime(600));
    expect(result.current).toEqual(b);
  });

  it('deve partir de onde está quando chega uma posição no meio do caminho', () => {
    const { result, rerender } = setup(a);
    rerender({ t: b });
    act(() => jest.advanceTimersByTime(500));
    const mid = result.current!;

    rerender({ t: a });
    act(() => jest.advanceTimersByTime(16));
    expect(result.current!.latitude).toBeCloseTo(mid.latitude, 2);
  });

  it('deve sumir quando não há posição', () => {
    const { result, rerender } = setup(a);
    rerender({ t: null });
    expect(result.current).toBeNull();
  });
});
