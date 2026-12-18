import { describe, expect, it } from 'vitest';
import { alignPointsToBestFitLine, nearestPointOnPolyline } from '../src/geometry';

describe('alignPointsToBestFitLine', () => {
  it('returns null for fewer than two points', () => {
    expect(alignPointsToBestFitLine([])).toBeNull();
    expect(alignPointsToBestFitLine([{ x: 1, y: 1 }])).toBeNull();
  });

  it('projects points onto a diagonal best-fit line', () => {
    const fit = alignPointsToBestFitLine([
      { x: 0, y: 0 },
      { x: 2, y: 2 },
      { x: 1, y: 1 },
    ]);
    expect(fit).not.toBeNull();
    expect(fit!.aligned[0].x).toBeCloseTo(fit!.aligned[0].y, 10);
    expect(fit!.aligned[1].x).toBeCloseTo(fit!.aligned[1].y, 10);
    expect(fit!.aligned[2].x).toBeCloseTo(fit!.aligned[2].y, 10);
    expect(fit!.start.x).toBeCloseTo(0, 10);
    expect(fit!.end.x).toBeCloseTo(2, 10);
  });

  it('fits a horizontal line and preserves each point along it', () => {
    const fit = alignPointsToBestFitLine([
      { x: 0, y: 1 },
      { x: 10, y: 0 },
      { x: 20, y: 1 },
    ]);
    expect(fit).not.toBeNull();
    for (let i = 0; i < fit!.aligned.length; i++) {
      expect(fit!.aligned[i].x).toBeCloseTo([0, 10, 20][i], 10);
      expect(fit!.aligned[i].y).toBeCloseTo(2 / 3, 10);
    }
    expect(fit!.start.x).toBeCloseTo(0, 10);
    expect(fit!.end.x).toBeCloseTo(20, 10);
  });

  it('fits a vertical line', () => {
    const fit = alignPointsToBestFitLine([
      { x: 1, y: 0 },
      { x: 1, y: 5 },
      { x: 1, y: 10 },
    ]);
    expect(fit).not.toBeNull();
    for (const point of fit!.aligned) {
      expect(point.x).toBeCloseTo(1, 10);
    }
    expect(fit!.start.y).toBeCloseTo(0, 10);
    expect(fit!.end.y).toBeCloseTo(10, 10);
  });
});

describe('nearestPointOnPolyline', () => {
  it('projects a point onto the inside of a segment', () => {
    expect(
      nearestPointOnPolyline({ x: 5, y: 5 }, [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
      ]),
    ).toEqual({ x: 5, y: 0 });
  });

  it('clamps the projection to the segment endpoints', () => {
    const segment = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ];
    expect(nearestPointOnPolyline({ x: -5, y: 2 }, segment)).toEqual({ x: 0, y: 0 });
    expect(nearestPointOnPolyline({ x: 15, y: 2 }, segment)).toEqual({ x: 10, y: 0 });
  });

  it('picks the closest segment of a polyline', () => {
    const polyline = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
    ];
    expect(nearestPointOnPolyline({ x: 5, y: 1 }, polyline)).toEqual({ x: 5, y: 0 });
    expect(nearestPointOnPolyline({ x: 11, y: 7 }, polyline)).toEqual({ x: 10, y: 7 });
  });

  it('handles single-point, empty and zero-length polylines', () => {
    expect(nearestPointOnPolyline({ x: 3, y: 4 }, [{ x: 1, y: 2 }])).toEqual({
      x: 1,
      y: 2,
    });
    expect(nearestPointOnPolyline({ x: 3, y: 4 }, [])).toBeNull();
    expect(
      nearestPointOnPolyline({ x: 3, y: 4 }, [
        { x: 1, y: 1 },
        { x: 1, y: 1 },
      ]),
    ).toEqual({ x: 1, y: 1 });
  });
});
