import * as THREE from 'three';
import type { Planet } from '@/data/planets';

function noise2D(ctx: CanvasRenderingContext2D, w: number, h: number, alpha: number, scale: number) {
  for (let x = 0; x < w; x += scale) {
    for (let y = 0; y < h; y += scale) {
      const v = (Math.random() - 0.5) * alpha;
      ctx.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v)})`;
      ctx.fillRect(x, y, scale, scale);
    }
  }
}

function bandTexture(
  colors: string[],
  bandCount: number,
  wobble = 0,
  spots: { x: number; y: number; rx: number; ry: number; color: string; alpha: number }[] = [],
  noiseAlpha = 0.12
): THREE.CanvasTexture {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  for (let i = 0; i <= bandCount; i++) {
    const t = i / bandCount;
    grad.addColorStop(t, colors[Math.floor(t * (colors.length - 1))]);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  if (wobble > 0) {
    for (let y = 0; y < h; y += 4) {
      ctx.globalAlpha = wobble;
      ctx.beginPath();
      const off = Math.sin(y * 0.05) * 20 + Math.sin(y * 0.013) * 34;
      ctx.fillStyle = colors[(y / 4) % 2 === 0 ? 0 : colors.length - 1];
      ctx.rect(off, y, w, 4);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  for (const s of spots) {
    ctx.globalAlpha = s.alpha;
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.ellipse(s.x * w, s.y * h, s.rx * w, s.ry * h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  noise2D(ctx, w, h, noiseAlpha, 3);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function rockyTexture(base: string, dark: string, light: string, craterAlpha = 0.5): THREE.CanvasTexture {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 2 + Math.random() * 26;
    ctx.globalAlpha = 0.06 + Math.random() * craterAlpha * 0.3;
    ctx.fillStyle = Math.random() > 0.5 ? dark : light;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 900; i++) {
    ctx.globalAlpha = 0.05 + Math.random() * 0.12;
    ctx.fillStyle = Math.random() > 0.5 ? dark : light;
    ctx.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 1 + Math.random() * 5);
  }
  ctx.globalAlpha = 1;
  noise2D(ctx, w, h, 0.18, 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function earthTexture(): THREE.CanvasTexture {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#1a4a72');
  ocean.addColorStop(0.5, '#2f7fb8');
  ocean.addColorStop(1, '#1a4a72');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);
  const continents: [number, number, number, number][] = [
    [0.16, 0.34, 0.07, 0.2], [0.21, 0.56, 0.05, 0.18], [0.28, 0.28, 0.13, 0.16],
    [0.31, 0.52, 0.09, 0.24], [0.47, 0.24, 0.22, 0.13], [0.5, 0.42, 0.07, 0.1],
    [0.53, 0.55, 0.09, 0.22], [0.75, 0.3, 0.15, 0.18], [0.78, 0.58, 0.12, 0.14],
  ];
  for (const [cx, cy, rw, rh] of continents) {
    ctx.fillStyle = '#3d6b35';
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 16) {
      const wob = 0.75 + Math.sin(a * 3 + cx * 20) * 0.18 + Math.cos(a * 5 + cy * 31) * 0.14;
      const px = cx * w + Math.cos(a) * rw * w * wob;
      const py = cy * h + Math.sin(a) * rh * h * wob;
      if (a === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a8a4a';
    ctx.globalAlpha = 0.5;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // polar ice
  ctx.fillStyle = '#e8f4ff';
  ctx.fillRect(0, 0, w, 26);
  ctx.fillRect(0, h - 26, w, 26);
  // cloud swirls
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.1 + Math.random() * 0.16;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(Math.random() * w, Math.random() * h, 12 + Math.random() * 46, 3 + Math.random() * 9, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  noise2D(ctx, w, h, 0.08, 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function sunTexture(): THREE.CanvasTexture {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ff9d1c';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 400; i++) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.22;
    ctx.fillStyle = Math.random() > 0.55 ? '#ffe9b0' : '#ff6a00';
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  noise2D(ctx, w, h, 0.2, 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPlanetTexture(planet: Planet): THREE.CanvasTexture {
  switch (planet.id) {
    case 'mercury':
      return rockyTexture('#a68d7c', '#6e5a4c', '#c9b29d', 0.7);
    case 'venus':
      return bandTexture(['#d8b078', '#e8cda0', '#d4a86e', '#e8d0a8', '#cfa268'], 10, 0.1, [], 0.1);
    case 'earth':
      return earthTexture();
    case 'mars':
      return rockyTexture('#b44f28', '#7a3018', '#d98a5c', 0.35);
    case 'jupiter':
      return bandTexture(
        ['#b89468', '#d9b98c', '#a37b50', '#e3cba0', '#c8a06a', '#d9b98c', '#b89468'],
        16, 0.16,
        [{ x: 0.68, y: 0.62, rx: 0.045, ry: 0.035, color: '#b04a30', alpha: 0.85 }],
        0.08
      );
    case 'saturn':
      return bandTexture(['#d9bd82', '#e8d5a4', '#cfae74', '#e3c78a', '#d4b47c'], 14, 0.1, [], 0.08);
    case 'uranus':
      return bandTexture(['#8fd0d6', '#a8e0e4', '#9fd8dc', '#b4e8ea'], 8, 0.04, [], 0.05);
    case 'neptune':
      return bandTexture(['#3b57c4', '#4466d8', '#3249a8', '#5073e0'], 9, 0.08, [{ x: 0.3, y: 0.4, rx: 0.05, ry: 0.03, color: '#1e2f70', alpha: 0.7 }], 0.08);
    default:
      return rockyTexture(planet.color, '#333333', '#ffffff');
  }
}

export function createSunTexture(): THREE.CanvasTexture {
  return sunTexture();
}

export function createRingTexture(): THREE.CanvasTexture {
  const w = 512, h = 32;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < w; x++) {
    const t = x / w;
    let alpha = 0.7;
    if (t < 0.06 || t > 0.97) alpha = 0;
    if (t > 0.6 && t < 0.67) alpha = 0.08; // Cassini division
    if (t > 0.33 && t < 0.38) alpha *= 0.45;
    const shade = 200 + Math.floor(Math.sin(t * 80) * 18 + Math.sin(t * 31) * 14);
    ctx.fillStyle = `rgba(${shade},${Math.floor(shade * 0.9)},${Math.floor(shade * 0.68)},${alpha})`;
    ctx.fillRect(x, 0, 1, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudTexture(): THREE.CanvasTexture {
  const w = 1024, h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    const x = Math.random() * w;
    const y = h * 0.12 + Math.random() * h * 0.76;
    const rx = 18 + Math.random() * 62;
    const ry = 5 + Math.random() * 15;
    ctx.globalAlpha = 0.10 + Math.random() * 0.22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (Math.random() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 24; i++) {
    ctx.globalAlpha = 0.05 + Math.random() * 0.07;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(Math.random() * w, h * 0.2 + Math.random() * h * 0.6, 90 + Math.random() * 130, 16 + Math.random() * 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGalaxyTexture(coreColor: string, armColor: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const core = ctx.createRadialGradient(cx, cx, 0, cx, cx, 90);
  core.addColorStop(0, '#fffdf5');
  core.addColorStop(0.35, coreColor);
  core.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);
  for (let arm = 0; arm < 2; arm++) {
    const offset = arm * Math.PI;
    for (let i = 0; i < 1300; i++) {
      const s = Math.random();
      const angle = s * Math.PI * 3.6 + offset;
      const radius = 14 + s * 225;
      const scatter = (1 - s) * 26 + 7;
      const px = cx + Math.cos(angle) * radius + (Math.random() - 0.5) * scatter;
      const py = cx + Math.sin(angle) * radius * 0.62 + (Math.random() - 0.5) * scatter;
      const al = 0.25 + Math.random() * 0.55;
      ctx.fillStyle = Math.random() < 0.16 ? '#bcd4ff' : armColor;
      ctx.globalAlpha = al;
      ctx.beginPath();
      ctx.arc(px, py, 0.6 + Math.random() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
