/* eslint-disable @next/next/no-css-tags -- Applied only to a static public route, not an essay. */
import type { CSSProperties } from "react";
import { routePress, type RoutePressKey } from "../data/route-press";
import { RoutePressDrawing } from "./RoutePressDrawing";

export function pressAttributes(id: RoutePressKey) {
  const { stock, ink, accent, spot, nightSpot, material, gesture } = routePress[id];
  return {
    "data-route-press": id, "data-press-gesture": gesture,
    style: { "--press-stock-base": stock, "--press-ink-base": ink,
      "--press-spot": spot, "--press-night-spot": nightSpot, "--press-accent-base": accent, "--press-material-base": material } as CSSProperties,
  };
}

export function RoutePressStyles() {
  return <link rel="stylesheet" href="/route-press.css" precedence="route-press" />;
}

export function RoutePress({ id, phase = 0 }: { id: RoutePressKey; phase?: number }) {
  return <div className="route-press__art" aria-hidden="true" data-press-phase={phase}>
    <RoutePressDrawing id={id} phase={phase} />
  </div>;
}

export function PressEnd({ id }: { id: RoutePressKey }) {
  return <div className="route-press-end" aria-hidden="true" {...pressAttributes(id)}>
    <RoutePress id={id} phase={1} />
  </div>;
}
