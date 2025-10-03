import { Point, Rectangle } from "pixi.js";
import { SAFE_ZONE_PADDING } from "./constants";

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function clampPointMut(point: Point, bounds: Rectangle): void {
  const right = bounds.x + bounds.width - SAFE_ZONE_PADDING;
  const bottom = bounds.y + bounds.height - SAFE_ZONE_PADDING;
  point.x = clamp(point.x, bounds.x + SAFE_ZONE_PADDING, right);
  point.y = clamp(point.y, bounds.y + SAFE_ZONE_PADDING, bottom);
}

export function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function normalize(
  vector: Point,
  fallback: Point = new Point(1, 0),
): Point {
  const length = Math.hypot(vector.x, vector.y);
  if (length === 0) {
    vector.copyFrom(fallback);
    return vector;
  }
  vector.set(vector.x / length, vector.y / length);
  return vector;
}

export function stepTowards(
  current: Point,
  target: Point,
  maxDistance: number,
  out: Point,
): void {
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= maxDistance) {
    out.set(target.x, target.y);
    return;
  }

  const scale = maxDistance / (distance || 1);
  out.set(current.x + dx * scale, current.y + dy * scale);
}

export function circleIntersectsRect(
  center: Point,
  radius: number,
  rect: Rectangle,
): boolean {
  const right = rect.x + rect.width;
  const bottom = rect.y + rect.height;
  const closestX = clamp(center.x, rect.x, right);
  const closestY = clamp(center.y, rect.y, bottom);
  const dx = center.x - closestX;
  const dy = center.y - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomPointInRect(rect: Rectangle): Point {
  return new Point(
    rect.x +
      SAFE_ZONE_PADDING +
      Math.random() * (rect.width - SAFE_ZONE_PADDING * 2),
    rect.y +
      SAFE_ZONE_PADDING +
      Math.random() * (rect.height - SAFE_ZONE_PADDING * 2),
  );
}

export function randomPointNear(
  origin: Point,
  radius: number,
  bounds: Rectangle,
): Point {
  const angle = Math.random() * Math.PI * 2;
  const distance = Math.random() * radius;
  const candidate = new Point(
    origin.x + SAFE_ZONE_PADDING + Math.cos(angle) * distance,
    origin.y + SAFE_ZONE_PADDING + Math.sin(angle) * distance,
  );
  clampPointMut(candidate, bounds);
  return candidate;
}
