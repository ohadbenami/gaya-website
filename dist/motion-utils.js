export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function progressBetween(value, start, end) {
  if (start === end) return value < start ? 0 : 1;
  return clamp((value - start) / (end - start), 0, 1);
}

export function lerp(start, end, progress) {
  return start + (end - start) * progress;
}

export function shouldCloseMenuOnResize(viewportWidth, breakpoint = 1040) {
  return viewportWidth > breakpoint;
}
