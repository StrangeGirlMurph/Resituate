export interface Point2D {
  x: number;
  y: number;
}

export interface BestFitLine {
  /** Orthogonal projection of each input point onto the fitted line. */
  aligned: Point2D[];
  /** Extreme projected points along the fitted line, for drawing it. */
  start: Point2D;
  end: Point2D;
}

/**
 * Fit an infinite line to `points` by total least squares (orthogonal
 * regression), which minimises the squared perpendicular distances and thus
 * the RMSE from the line. Returns the projected points and the line's extent
 * along its principal axis. Requires at least two points.
 */
export function alignPointsToBestFitLine(points: Point2D[]): BestFitLine | null {
  if (points.length < 2) return null;

  let meanX = 0;
  let meanY = 0;
  for (const point of points) {
    meanX += point.x;
    meanY += point.y;
  }
  meanX /= points.length;
  meanY /= points.length;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const point of points) {
    const dx = point.x - meanX;
    const dy = point.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  // Direction of the principal eigenvector of the scatter matrix. Doubling the
  // angle maps the direction to a full 180° line orientation.
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);

  let minT = Infinity;
  let maxT = -Infinity;
  const aligned = points.map((point) => {
    const dx = point.x - meanX;
    const dy = point.y - meanY;
    const t = dx * ux + dy * uy;
    minT = Math.min(minT, t);
    maxT = Math.max(maxT, t);
    return { x: meanX + t * ux, y: meanY + t * uy };
  });

  return {
    aligned,
    start: { x: meanX + minT * ux, y: meanY + minT * uy },
    end: { x: meanX + maxT * ux, y: meanY + maxT * uy },
  };
}

/**
 * Closest point on a polyline to `point`, using orthogonal projection onto each
 * segment and clamping to the segment's endpoints. Returns `null` for an empty
 * polyline. A one-point polyline projects to that point.
 */
export function nearestPointOnPolyline(
  point: Point2D,
  points: Point2D[],
): Point2D | null {
  if (points.length === 0) return null;
  if (points.length === 1) return { ...points[0] };

  let bestX = points[0].x;
  let bestY = points[0].y;
  let bestDistance = Infinity;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    let t =
      lengthSquared === 0
        ? 0
        : ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared;
    t = Math.max(0, Math.min(1, t));

    const x = a.x + t * dx;
    const y = a.y + t * dy;
    const distance = (point.x - x) ** 2 + (point.y - y) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      bestX = x;
      bestY = y;
    }
  }

  return { x: bestX, y: bestY };
}
