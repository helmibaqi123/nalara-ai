/** Geometri dekoratif; tidak memakai mikrofon atau data audio pengguna. */
export type WavePoint = { x: number; z: number; perspective: number };

export function waveProfile(width: number, density = 1, amplitude = 1, dpr = 1) {
  const mobile = width < 640;
  const safeDensity = Number.isFinite(density) ? Math.min(1.5, Math.max(0.2, density)) : 1;
  const factor = Math.sqrt(safeDensity * (mobile ? 0.34 : width < 1000 ? 0.68 : 1));
  return {
    columns: Math.round(112 * factor),
    rows: Math.round(68 * factor),
    amplitude: (Number.isFinite(amplitude) ? Math.min(2, Math.max(0, amplitude)) : 1) * (mobile ? 0.62 : 1),
    dpr: Math.min(Math.max(dpr, 1), mobile ? 1.5 : 1.75),
    scale: Math.max(0.62, width / 1280),
  };
}

export function createWaveSurface(columns: number, rows: number): WavePoint[] {
  const points: WavePoint[] = [];
  // Dari belakang ke depan, sehingga tidak perlu mengurutkan titik setiap frame.
  for (let row = 0; row < rows; row++) {
    const z = (1 - row / (rows - 1)) * 1100;
    for (let column = 0; column < columns; column++) {
      points.push({ x: (column / (columns - 1) - 0.5) * 1680, z, perspective: 720 / (720 + z) });
    }
  }
  return points;
}

export function projectWavePoint(point: WavePoint, time: number, width: number, height: number, scale: number, amplitude: number) {
  const { x, z, perspective } = point;
  const wave = Math.sin(x * 0.007 + z * 0.003 - time * 0.8) * 0.62
    + Math.sin(x * 0.011 - z * 0.005 - time * 0.45) * 0.27
    + Math.cos(z * 0.009 + x * 0.002 - time * 0.25) * 0.19;
  const edge = Math.min(1, (840 - Math.abs(x)) / 130);
  return {
    x: width * 0.78 + (x + z * 0.12) * perspective * scale,
    y: height * 0.58 + (155 - z * 0.24 - wave * 155 * amplitude) * perspective * scale,
    radius: (0.6 + perspective * 0.85) * Math.min(scale, 1.25),
    opacity: Math.max(0, edge) * (0.22 + perspective * 0.62),
    highlight: wave > 0.57,
  };
}

type FrameLoopOptions = {
  draw: (time: number) => void;
  requestFrame: (callback: FrameRequestCallback) => number;
  cancelFrame: (id: number) => void;
  speed: number;
  initialTime?: number;
};

/** Satu loop aktif; animasi tidak mengejar waktu selama tab atau hero tersembunyi. */
export function createWaveLoop({ draw, requestFrame, cancelFrame, speed, initialTime = 0 }: FrameLoopOptions) {
  let frameId: number | null = null;
  let running = false;
  let disposed = false;
  let previous: number | null = null;
  let lastPaint: number | null = null;
  let elapsed = initialTime;
  const rate = Number.isFinite(speed) ? Math.min(3, Math.max(0, speed)) : 0.65;

  function frame(timestamp: number) {
    frameId = null;
    if (!running || disposed) return;
    if (previous !== null) elapsed += Math.min(60, Math.max(0, timestamp - previous)) * 0.001 * rate;
    previous = timestamp;
    // Maksimal 40 fps untuk mengurangi beban, termasuk pada layar 120 Hz.
    if (lastPaint === null || timestamp - lastPaint >= 25) { draw(elapsed); lastPaint = timestamp; }
    frameId = requestFrame(frame);
  }

  return {
    render: () => { if (!disposed) draw(elapsed); },
    setActive(active: boolean) {
      if (disposed || active === running) return;
      running = active;
      if (active) frameId = requestFrame(frame);
      else {
        if (frameId !== null) cancelFrame(frameId);
        frameId = null;
        previous = null;
        lastPaint = null;
      }
    },
    dispose() {
      disposed = true;
      running = false;
      if (frameId !== null) cancelFrame(frameId);
      frameId = null;
    },
  };
}
