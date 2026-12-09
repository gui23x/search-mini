import React, { useEffect, useRef } from "react";
import { MusicVisualizationMode } from "../types";

type CanvasMode =
  | "quadSine"
  | "tripleSine"
  | "saturnOrbit"
  | "sideRocket"
  | "sportsCarMeteor"
  | "infinityLoop"
  | "quintupleWaves"
  | "vinylSideWave"
  | "acousticBeam"
  | "continuousTape"
  | "orbitalVinyl"
  | "lissajousWave";

const isCanvasMode = (mode: MusicVisualizationMode): mode is CanvasMode =>
  mode === "quadSine" ||
  mode === "tripleSine" ||
  mode === "saturnOrbit" ||
  mode === "sideRocket" ||
  mode === "sportsCarMeteor" ||
  mode === "infinityLoop" ||
  mode === "quintupleWaves" ||
  mode === "vinylSideWave" ||
  mode === "acousticBeam" ||
  mode === "continuousTape" ||
  mode === "orbitalVinyl" ||
  mode === "lissajousWave";

const drawWaves = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  count: 3 | 4,
) => {
  const maxAmplitude = height / 2 - 5;
  const waves =
    count === 4
      ? [
          { ratio: 0.68, freq: 0.068, speed: 0.0014, phase: 0, bobSpeed: 0.0018, bobPhase: 0, alpha: 0.9, lineWidth: 1.4 },
          { ratio: 0.62, freq: 0.082, speed: -0.0017, phase: 1.6, bobSpeed: 0.0021, bobPhase: 1.5, alpha: 0.75, lineWidth: 1.25 },
          { ratio: 0.72, freq: 0.056, speed: 0.0012, phase: 3.1, bobSpeed: 0.0015, bobPhase: 3.1, alpha: 0.68, lineWidth: 1.2 },
          { ratio: 0.56, freq: 0.095, speed: -0.002, phase: 4.7, bobSpeed: 0.0024, bobPhase: 4.7, alpha: 0.45, lineWidth: 1.05 },
        ]
      : [
          { ratio: 0.7, freq: 0.064, speed: 0.0016, phase: 0.3, bobSpeed: 0.0019, bobPhase: 0, alpha: 0.92, lineWidth: 1.5 },
          { ratio: 0.64, freq: 0.078, speed: -0.0019, phase: 2.1, bobSpeed: 0.0022, bobPhase: 2.1, alpha: 0.75, lineWidth: 1.3 },
          { ratio: 0.68, freq: 0.052, speed: 0.0013, phase: 4.2, bobSpeed: 0.0016, bobPhase: 4.2, alpha: 0.72, lineWidth: 1.2 },
        ];

  waves.forEach((wave, index) => {
    const verticalOffset =
      Math.sin(time * wave.bobSpeed + wave.bobPhase) *
      (maxAmplitude * (count === 4 ? 0.28 : 0.26));
    const amplitude =
      maxAmplitude *
      wave.ratio *
      (count === 4
        ? 0.82 + 0.18 * Math.cos(time * wave.bobSpeed * 0.8 + wave.bobPhase)
        : 0.85 + 0.15 * Math.sin(time * wave.bobSpeed + wave.bobPhase));
    ctx.beginPath();
    ctx.strokeStyle = `rgba(229, 229, 229, ${wave.alpha})`;
    ctx.lineWidth = wave.lineWidth;
    for (let x = 0; x <= width; x += 2) {
      const envelope =
        count === 4
          ? Math.sin((x / width) * Math.PI)
          : Math.pow(Math.sin((x / width) * Math.PI), 0.7);
      const y =
        height / 2 +
        verticalOffset * envelope +
        Math.sin(x * wave.freq + time * wave.speed + wave.phase) *
          amplitude *
          envelope;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
};

const drawSaturn = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const radiusX = Math.min(34, width * 0.14);
  const radiusY = radiusX * 0.34;
  const planetRadius = Math.max(2, Math.min(11.5, height / 2 - 9));
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-0.32);
  const moons = [
    { angle: time * 0.0012, orbitX: radiusX * 1.18, orbitY: radiusY * 1.18, radius: 2, color: "#e5e5e5" },
    { angle: time * 0.0008 + 2.4, orbitX: radiusX * 1.38, orbitY: radiusY * 1.38, radius: 1.5, color: "#8a8a8a" },
  ];

  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(138, 138, 138, 0.75)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX * 0.78, radiusY * 0.78, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(82, 82, 82, 0.65)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  moons.filter((moon) => Math.sin(moon.angle) < 0).forEach((moon) => {
    ctx.beginPath();
    ctx.arc(
      Math.cos(moon.angle) * moon.orbitX,
      Math.sin(moon.angle) * moon.orbitY,
      moon.radius,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = moon.color;
    ctx.fill();
  });

  ctx.beginPath();
  ctx.arc(0, 0, planetRadius, 0, Math.PI * 2);
  ctx.fillStyle = "#191919";
  ctx.fill();
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 1.35;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, planetRadius * 0.65, -0.4, 1.3);
  ctx.strokeStyle = "rgba(138, 138, 138, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI);
  ctx.strokeStyle = "rgba(229, 229, 229, 0.88)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, radiusX * 0.78, radiusY * 0.78, 0, 0, Math.PI);
  ctx.strokeStyle = "rgba(138, 138, 138, 0.72)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  moons.filter((moon) => Math.sin(moon.angle) >= 0).forEach((moon) => {
    ctx.beginPath();
    ctx.arc(
      Math.cos(moon.angle) * moon.orbitX,
      Math.sin(moon.angle) * moon.orbitY,
      moon.radius,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = moon.color;
    ctx.fill();
  });
  ctx.restore();
};

const drawRocket = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const stars = [
    [0.12, 0.22, 1.1, 0.018],
    [0.34, 0.78, 0.9, 0.012],
    [0.56, 0.18, 1.2, 0.022],
    [0.78, 0.82, 1, 0.015],
    [0.91, 0.28, 0.8, 0.01],
    [0.24, 0.52, 0.7, 0.009],
    [0.68, 0.48, 0.9, 0.014],
  ];
  stars.forEach(([x, y, radius, speed], index) => {
    const starX = ((x * width - time * speed) % width + width) % width;
    const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.0025 + index));
    ctx.beginPath();
    ctx.arc(starX, y * height, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(229, 229, 229, ${alpha})`;
    ctx.fill();
  });

  const travel = ((time * 0.028) % (width + 110)) - 55;
  const hoverY = height / 2 + Math.sin(time * 0.0022) * 4.5;
  ctx.save();
  ctx.translate(travel, hoverY);
  ctx.rotate(Math.cos(time * 0.0022) * 0.04);
  for (let particle = 1; particle <= 10; particle++) {
    const x = -14 - particle * 4.5;
    const y = Math.sin(time * 0.012 - particle * 0.7) * (1.2 + particle * 0.22);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.4, 2.2 - particle * 0.18), 0, Math.PI * 2);
    ctx.fillStyle = `rgba(229, 229, 229, ${Math.max(0, 0.65 - particle * 0.06)})`;
    ctx.fill();
  }
  const flameLength = 7 + Math.sin(time * 0.025) * 2.5;
  ctx.beginPath();
  ctx.moveTo(-12, -2.5);
  ctx.lineTo(-12 - flameLength, 0);
  ctx.lineTo(-12, 2.5);
  ctx.closePath();
  ctx.fillStyle = "rgba(229, 229, 229, 0.85)";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -4.5);
  ctx.lineTo(-13, -8.5);
  ctx.lineTo(-4, -4.5);
  ctx.moveTo(-8, 4.5);
  ctx.lineTo(-13, 8.5);
  ctx.lineTo(-4, 4.5);
  ctx.strokeStyle = "#8a8a8a";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, -4.5);
  ctx.lineTo(4, -4.5);
  ctx.quadraticCurveTo(13, -4.5, 17, 0);
  ctx.quadraticCurveTo(13, 4.5, 4, 4.5);
  ctx.lineTo(-10, 4.5);
  ctx.closePath();
  ctx.fillStyle = "#191919";
  ctx.fill();
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(4, 0, 2.1, 0, Math.PI * 2);
  ctx.strokeStyle = "#8a8a8a";
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
};

const drawCar = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const roadY = height - 7;
  const stars = [
    [0.06, 0.18, 1, 0.014], [0.16, 0.42, 0.7, 0.008],
    [0.28, 0.22, 1.1, 0.018], [0.39, 0.52, 0.8, 0.01],
    [0.48, 0.15, 1.2, 0.021], [0.59, 0.36, 0.9, 0.012],
    [0.71, 0.19, 1.1, 0.017], [0.82, 0.46, 0.8, 0.009],
    [0.91, 0.25, 1, 0.015], [0.97, 0.55, 0.7, 0.007],
  ];
  stars.forEach(([x, y, radius, speed], index) => {
    const starX = ((x * width - time * speed) % width + width) % width;
    const alpha = 0.2 + 0.65 * (0.5 + 0.5 * Math.sin(time * 0.0022 + index * 1.4));
    ctx.beginPath();
    ctx.arc(starX, y * (roadY - 14), radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(229, 229, 229, ${alpha})`;
    ctx.fill();
  });

  [
    { cycle: 5200, offset: 0, start: 0.88, y: 4, dx: -75, dy: 21 },
    { cycle: 7400, offset: 3100, start: 0.64, y: 3, dx: -62, dy: 18 },
  ].forEach((meteor) => {
    const localTime = (time + meteor.offset) % meteor.cycle;
    if (localTime >= 1550) return;
    const progress = localTime / 1550;
    const ease = 1 - Math.pow(1 - progress, 2);
    const headX = width * meteor.start + meteor.dx * ease;
    const headY = meteor.y + meteor.dy * ease;
    const tailLength = 28 * Math.sin(progress * Math.PI);
    const angle = Math.atan2(meteor.dy, meteor.dx);
    const tailX = headX - Math.cos(angle) * tailLength;
    const tailY = headY - Math.sin(angle) * tailLength;
    const alpha = Math.sin(progress * Math.PI) * 0.88;
    const gradient = ctx.createLinearGradient(headX, headY, tailX, tailY);
    gradient.addColorStop(0, `rgba(229, 229, 229, ${alpha})`);
    gradient.addColorStop(1, "rgba(229, 229, 229, 0)");
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    ctx.lineTo(tailX, tailY);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.3;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(headX, headY, 1.1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();
  });

  ctx.beginPath();
  ctx.moveTo(6, roadY);
  ctx.lineTo(width - 6, roadY);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.rect(6, roadY - 2, width - 12, 4);
  ctx.clip();
  const dashOffset = (time * 0.065) % 28;
  ctx.strokeStyle = "#666";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let x = -dashOffset; x < width + 28; x += 28) {
    ctx.moveTo(x, roadY);
    ctx.lineTo(x + 11, roadY);
  }
  ctx.stroke();
  ctx.restore();

  const carX = 44;
  const wheelRadius = 3.7;
  const wheelY = roadY - wheelRadius;
  const bounce = Math.sin(time * 0.015) * 0.4;
  ctx.save();
  ctx.translate(carX, bounce);
  for (let streak = 0; streak < 3; streak++) {
    const progress = (time * 0.0022 + streak * 0.33) % 1;
    const startX = -27 - progress * 14;
    const length = 8 + Math.sin(progress * Math.PI) * 7;
    const alpha = Math.sin(progress * Math.PI) * 0.32;
    ctx.beginPath();
    ctx.moveTo(startX, wheelY - 3.5 - streak * 3.2);
    ctx.lineTo(startX - length, wheelY - 3.5 - streak * 3.2);
    ctx.strokeStyle = `rgba(180, 180, 180, ${alpha})`;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  const beamLength = Math.min(76, width * 0.32);
  const beam = ctx.createLinearGradient(25, wheelY - 4.2, 25 + beamLength, wheelY - 3);
  beam.addColorStop(0, "rgba(229, 229, 229, 0.24)");
  beam.addColorStop(0.6, "rgba(229, 229, 229, 0.07)");
  beam.addColorStop(1, "rgba(229, 229, 229, 0)");
  ctx.beginPath();
  ctx.moveTo(25, wheelY - 4.8);
  ctx.lineTo(25 + beamLength, wheelY - 10.5);
  ctx.lineTo(25 + beamLength, wheelY + 0.5);
  ctx.lineTo(25, wheelY - 3);
  ctx.closePath();
  ctx.fillStyle = beam;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, wheelY - 7.5);
  ctx.lineTo(-24.5, wheelY - 12.2);
  ctx.lineTo(-27, wheelY - 12.6);
  ctx.lineTo(-19.5, wheelY - 11.4);
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 1.15;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-24, wheelY - 1.5);
  ctx.lineTo(-25, wheelY - 6.8);
  ctx.lineTo(-19.5, wheelY - 8.2);
  ctx.quadraticCurveTo(-11, wheelY - 13.2, -3.5, wheelY - 13.2);
  ctx.quadraticCurveTo(3.5, wheelY - 13, 10.5, wheelY - 7.6);
  ctx.quadraticCurveTo(19.5, wheelY - 6.6, 26.5, wheelY - 3.8);
  ctx.lineTo(27.5, wheelY - 1.5);
  ctx.closePath();
  ctx.fillStyle = "#171717";
  ctx.fill();
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 1.25;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-13.5, wheelY - 8.4);
  ctx.quadraticCurveTo(-7.5, wheelY - 11.8, -2.5, wheelY - 11.8);
  ctx.quadraticCurveTo(2.5, wheelY - 11.6, 7.5, wheelY - 8.1);
  ctx.closePath();
  ctx.strokeStyle = "#6e6e6e";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22.5, wheelY - 4.7);
  ctx.lineTo(26.2, wheelY - 3.8);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  [-14.5, 14.5].forEach((offsetX) => {
    const x = carX + offsetX;
    ctx.beginPath();
    ctx.arc(x, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#121212";
    ctx.fill();
    ctx.strokeStyle = "#e5e5e5";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    for (let spoke = 0; spoke < 3; spoke++) {
      const angle = time * 0.016 + (spoke * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * 2.4, wheelY + Math.sin(angle) * 2.4);
      ctx.lineTo(x - Math.cos(angle) * 2.4, wheelY - Math.sin(angle) * 2.4);
      ctx.strokeStyle = "#8a8a8a";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }
  });
};

const drawInfinity = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const radiusX = Math.min(38, width * 0.14);
  const scaleY = (height / 2 - 7) / (radiusX * 0.36);
  const point = (angle: number) => {
    const denominator = 1 + Math.sin(angle) ** 2;
    return {
      x: centerX + (radiusX * Math.cos(angle)) / denominator,
      y:
        centerY +
        ((radiusX * Math.sin(angle) * Math.cos(angle)) / denominator) * scaleY,
    };
  };
  ctx.beginPath();
  ctx.strokeStyle = "#525252";
  ctx.lineWidth = 1.5;
  for (let index = 0; index <= 120; index++) {
    const current = point((index / 120) * Math.PI * 2);
    if (index === 0) ctx.moveTo(current.x, current.y);
    else ctx.lineTo(current.x, current.y);
  }
  ctx.stroke();
  const head = (time * 0.0017) % (Math.PI * 2);
  ctx.beginPath();
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (let index = 0; index <= 44; index++) {
    const current = point(head - (index / 44) * 1.9);
    if (index === 0) ctx.moveTo(current.x, current.y);
    else ctx.lineTo(current.x, current.y);
  }
  ctx.stroke();
};

const drawQuintupleWaves = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const maxAmplitude = height / 2 - 6;
  for (let index = 0; index < 5; index++) {
    const amplitude = maxAmplitude * (0.65 + (index % 3) * 0.16);
    const frequency = 0.038 + index * 0.007;
    const speed = (index % 2 === 0 ? 1 : -1) * (0.0012 + index * 0.00022);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(229, 229, 229, ${0.38 + (index / 4) * 0.5})`;
    ctx.lineWidth = 1.15;
    for (let x = 0; x <= width; x += 2) {
      const envelope = Math.sin((x / width) * Math.PI);
      const y =
        height / 2 +
        Math.sin(x * frequency + time * speed + index * 1.25) *
          amplitude *
          envelope;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const drawVinylSideWave = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const startX = 52;
  const span = Math.max(20, width - 8 - startX);
  const maxAmplitude = height / 2 - 6;
  for (let line = 0; line < 3; line++) {
    ctx.beginPath();
    ctx.strokeStyle = [
      "rgba(229, 229, 229, 0.85)",
      "rgba(138, 138, 138, 0.65)",
      "rgba(82, 82, 82, 0.6)",
    ][line];
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= span; x += 2) {
      const envelope = Math.sin((x / span) * Math.PI);
      const y =
        height / 2 +
        Math.sin(x * 0.065 - time * (0.002 + line * 0.0006) + line * 1.4) *
          (maxAmplitude * (0.85 - line * 0.15)) *
          envelope;
      if (x === 0) ctx.moveTo(startX, y);
      else ctx.lineTo(startX + x, y);
    }
    ctx.stroke();
  }
};

const drawAcousticBeam = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const maxAmplitude = height / 2 - 5;
  for (let index = 0; index < 7; index++) {
    const factor = (index - 3) / 3;
    const amplitude = maxAmplitude * (1 - Math.abs(factor) * 0.24);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(229, 229, 229, ${0.24 + (1 - Math.abs(factor)) * 0.58})`;
    ctx.lineWidth = 1.05;
    for (let x = 0; x <= width; x += 2) {
      const envelope = Math.pow(Math.sin((x / width) * Math.PI), 2.1);
      const y =
        height / 2 +
        Math.sin(x * (0.052 + index * 0.004) + time * (0.0014 + index * 0.00018) + index * 0.55) *
          amplitude *
          envelope;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const drawTape = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const maxAmplitude = height / 2 - 6;
  [
    { ratio: 0.9, frequency: 0.042, speed: 0.0014, phase: 0, fill: "rgba(229, 229, 229, 0.12)", stroke: "rgba(229, 229, 229, 0.82)" },
    { ratio: 0.8, frequency: 0.052, speed: -0.0018, phase: 2.1, fill: "rgba(138, 138, 138, 0.14)", stroke: "rgba(138, 138, 138, 0.68)" },
  ].forEach((ribbon) => {
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    for (let x = 0; x <= width; x += 2) {
      const envelope = Math.sin((x / width) * Math.PI);
      const y =
        height / 2 +
        Math.sin(x * ribbon.frequency + time * ribbon.speed + ribbon.phase) *
          maxAmplitude *
          ribbon.ratio *
          envelope;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ribbon.stroke;
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.lineTo(width, height / 2);
    ctx.closePath();
    ctx.fillStyle = ribbon.fill;
    ctx.fill();
  });
};

const drawOrbitalVinyl = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const radius = Math.max(1, height / 2 - 4);
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
  ctx.strokeStyle = "#525252";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const start = (time * 0.0008) % (Math.PI * 2);
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, radius, start, start + Math.PI * 1.15);
  ctx.strokeStyle = "#e5e5e5";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.stroke();
};

const drawLissajous = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const radiusX = Math.min(width * 0.36, 110);
  const radiusY = Math.max(1, height / 2 - 6);
  const phaseShift = time * 0.0005;
  const drawPath = (start: number, end: number, steps: number) => {
    ctx.beginPath();
    for (let index = 0; index <= steps; index++) {
      const angle = start + (index / steps) * (end - start);
      const x = centerX + Math.sin(3 * angle + phaseShift) * radiusX;
      const y = centerY + Math.sin(4 * angle) * radiusY;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  ctx.strokeStyle = "rgba(82, 82, 82, 0.55)";
  ctx.lineWidth = 1;
  drawPath(0, Math.PI * 2, 180);
  ctx.strokeStyle = "rgba(229, 229, 229, 0.9)";
  ctx.lineWidth = 1.45;
  drawPath((time * 0.0014) % (Math.PI * 2), (time * 0.0014) % (Math.PI * 2) + 1.45, 60);
};

const draw = (
  mode: CanvasMode,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) => {
  ctx.clearRect(0, 0, width, height);
  switch (mode) {
    case "quadSine":
      drawWaves(ctx, width, height, time, 4);
      break;
    case "tripleSine":
      drawWaves(ctx, width, height, time, 3);
      break;
    case "saturnOrbit":
      drawSaturn(ctx, width, height, time);
      break;
    case "sideRocket":
      drawRocket(ctx, width, height, time);
      break;
    case "sportsCarMeteor":
      drawCar(ctx, width, height, time);
      break;
    case "infinityLoop":
      drawInfinity(ctx, width, height, time);
      break;
    case "quintupleWaves":
      drawQuintupleWaves(ctx, width, height, time);
      break;
    case "vinylSideWave":
      drawVinylSideWave(ctx, width, height, time);
      break;
    case "acousticBeam":
      drawAcousticBeam(ctx, width, height, time);
      break;
    case "continuousTape":
      drawTape(ctx, width, height, time);
      break;
    case "orbitalVinyl":
      drawOrbitalVinyl(ctx, width, height, time);
      break;
    case "lissajousWave":
      drawLissajous(ctx, width, height, time);
      break;
  }
};

export const MusicCanvasVisualization: React.FC<{
  mode: MusicVisualizationMode;
  isPlaying: boolean;
}> = ({ mode, isPlaying }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isCanvasMode(mode)) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    let frameId = 0;
    let width = 0;
    let height = 0;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const shouldAnimate = isPlaying && !reduceMotion;
    const renderFrame = (time: number) => {
      context.clearRect(0, 0, width, height);
      draw(mode, context, width, height, time);
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      renderFrame(0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const animate = (time: number) => {
      renderFrame(time);
      frameId = window.requestAnimationFrame(animate);
    };
    if (shouldAnimate) frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [isPlaying, mode]);

  if (!isCanvasMode(mode)) return null;
  return <canvas ref={canvasRef} className="music-visual-canvas" aria-hidden="true" />;
};
