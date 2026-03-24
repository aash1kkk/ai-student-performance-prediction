import React, { useEffect, useRef } from 'react';
import * as Charts from '../lib/charts.js';

/**
 * Generic canvas chart wrapper.
 * type: 'bar' | 'line' | 'doughnut' | 'ring' | 'sparkline'
 * deps: values that should re-trigger draw (array)
 */
export default function CanvasChart({ type, drawFn, deps = [], style = {}, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    // Small RAF delay to ensure canvas is laid out
    const id = requestAnimationFrame(() => {
      drawFn(ref.current);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return <canvas ref={ref} className={className} style={style} />;
}
