/**
 * Self-contained 3D Chemistry Laboratory scene rendered on an HTML5 Canvas
 * inside a React Native WebView.
 *
 * - Zero external network or CDN dependencies (100% offline-ready).
 * - Renders on-demand on camera/selection changes to conserve Android battery/GPU.
 * - Supports single-finger orbit, pinch-to-zoom, tap-to-select, and RN bridge commands.
 */

export function buildLabSceneHtml(isDarkUi: boolean): string {
  const frameBg = isDarkUi ? '#0B1220' : '#111827';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; user-select: none; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: ${frameBg};
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    touch-action: none;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
</head>
<body>
<canvas id="labCanvas"></canvas>
<script>
(function() {
  const canvas = document.getElementById('labCanvas');
  const ctx = canvas.getContext('2d');

  let width = 360;
  let height = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Camera state
  const DEFAULT_CAM = { yaw: -0.42, pitch: 0.34, dist: 11.8, targetY: 0.75 };
  let cam = { ...DEFAULT_CAM };
  let selectedId = null;

  // Phase 2 simulation visual state (no continuous loop; droplet runs brief 360ms burst)
  const DEFAULT_SIM = {
    titrationActive: false,
    buretteLevel: 1.0,
    flaskLevel: 0.38,
    flaskColor: '#2dd4bf',
    stopcockOpen: false,
    dropletY: -1,
    phActive: false,
    probeImmersed: false,
    sampleColor: '#38bdf8',
    solubilityActive: false,
    solColor: '#7dd3fc',
    precipitateFrac: 0,
    tempNorm: 0.25,
    galvanicActive: false,
    leftSolColor: '#e2e8f0',
    rightSolColor: '#38bdf8',
    leftMetalColor: '#94a3b8',
    rightMetalColor: '#d97706',
    electronFlow: 'none',
    electronStep: 0,
  };
  let sim = { ...DEFAULT_SIM };
  let dropTimer = null;
  let electronTimer = null;

  function postRN(payload) {
    try {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    } catch (e) {}
  }

  function resize() {
    width = window.innerWidth || 360;
    height = window.innerHeight || 360;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  // 3D Math helpers
  function project(x, y, z) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const ry = y - cam.targetY;

    // Rotate around Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate around X (pitch)
    const y2 = ry * cp - z1 * sp;
    const z2 = ry * sp + z1 * cp + cam.dist;

    if (z2 <= 0.35) return null;
    const fov = Math.min(width, height) * 0.98;
    const scale = fov / z2;
    return {
      x: width * 0.5 + x1 * scale,
      y: height * 0.53 - y2 * scale,
      z: z2,
      scale: scale
    };
  }

  function shadeHex(hex, factor) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    let r = Math.round(((num >> 16) & 255) * factor);
    let g = Math.round(((num >> 8) & 255) * factor);
    let b = Math.round((num & 255) * factor);
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  // Collect faces for painter's algorithm sorting
  let faces = [];
  let hitTargets = [];

  function addQuad(pts3d, color, strokeColor, alpha, id, lightBias) {
    const pts = [];
    let zSum = 0;
    for (let i = 0; i < pts3d.length; i++) {
      const p = project(pts3d[i][0], pts3d[i][1], pts3d[i][2]);
      if (!p) return;
      pts.push(p);
      zSum += p.z;
    }
    const avgZ = zSum / pts.length;
    faces.push({
      type: 'poly',
      pts,
      z: avgZ,
      color,
      strokeColor: strokeColor || null,
      alpha: alpha == null ? 1 : alpha,
      id: id || null,
      lightBias: lightBias || 0
    });
  }

  function addBox(cx, cy, cz, sx, sy, sz, baseColor, id, alpha, stroke) {
    const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    const v = [
      [cx - hx, cy - hy, cz - hz],
      [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz],
      [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz],
      [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz],
      [cx - hx, cy + hy, cz + hz]
    ];
    // Top, Front, Right, Left, Back, Bottom
    addQuad([v[3], v[2], v[6], v[7]], shadeHex(baseColor, 1.12), stroke, alpha, id);
    addQuad([v[4], v[5], v[6], v[7]], shadeHex(baseColor, 0.96), stroke, alpha, id);
    addQuad([v[1], v[2], v[6], v[5]], shadeHex(baseColor, 0.82), stroke, alpha, id);
    addQuad([v[0], v[3], v[7], v[4]], shadeHex(baseColor, 0.88), stroke, alpha, id);
    addQuad([v[0], v[1], v[2], v[3]], shadeHex(baseColor, 0.72), stroke, alpha, id);
    addQuad([v[0], v[1], v[5], v[4]], shadeHex(baseColor, 0.65), stroke, alpha, id);
  }

  function addCylinder(cx, baseY, cz, rBottom, rTop, h, segments, color, id, alpha, stroke) {
    const ptsB = [];
    const ptsT = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      ptsB.push([cx + ca * rBottom, baseY, cz + sa * rBottom]);
      ptsT.push([cx + ca * rTop, baseY + h, cz + sa * rTop]);
    }
    for (let i = 0; i < segments; i++) {
      const next = (i + 1) % segments;
      const a = ((i + 0.5) / segments) * Math.PI * 2;
      const light = 0.78 + 0.28 * Math.max(0, Math.cos(a - 0.8));
      addQuad(
        [ptsB[i], ptsB[next], ptsT[next], ptsT[i]],
        shadeHex(color, light),
        stroke,
        alpha,
        id
      );
    }
    // Top cap
    const topPts = [];
    let zSum = 0;
    let valid = true;
    for (let i = 0; i < segments; i++) {
      const p = project(ptsT[i][0], ptsT[i][1], ptsT[i][2]);
      if (!p) { valid = false; break; }
      topPts.push(p);
      zSum += p.z;
    }
    if (valid) {
      faces.push({
        type: 'poly',
        pts: topPts,
        z: zSum / segments,
        color: shadeHex(color, 1.15),
        strokeColor: stroke || null,
        alpha: alpha == null ? 1 : alpha,
        id: id || null
      });
    }
  }

  function addShadowDisc(cx, cy, cz, rx, rz) {
    const p = project(cx, cy, cz);
    if (!p) return;
    faces.push({
      type: 'shadow',
      x: p.x,
      y: p.y,
      rx: rx * p.scale,
      rz: rz * p.scale * 0.55,
      z: p.z + 0.05
    });
  }

  function registerHit(id, label, x, y, z, radiusWorld) {
    const p = project(x, y, z);
    if (!p) return;
    hitTargets.push({
      id,
      label,
      x: p.x,
      y: p.y,
      r: Math.max(20, radiusWorld * p.scale),
      z: p.z
    });
  }

  function buildLabScene() {
    faces = [];
    hitTargets = [];

    // 1. Lab Room Back Wall & Floor Grid (bright realistic scientific lab)
    addBox(0, 1.8, -3.15, 11.2, 5.2, 0.16, '#e6eff8', null, 1, '#cfdceb');
    // Lab floor
    addBox(0, -1.55, 0.2, 11.2, 0.12, 7.0, '#cfdbe8', null, 1, '#bccbd9');

    // 2. Chemical Storage Shelves (back left)
    addBox(-2.85, 1.95, -2.75, 2.5, 0.1, 0.52, '#64748b', 'shelves', 1, '#475569');
    addBox(-2.85, 2.85, -2.75, 2.5, 0.1, 0.52, '#64748b', 'shelves', 1, '#475569');
    addBox(-4.0, 2.4, -2.75, 0.08, 1.15, 0.48, '#475569', 'shelves', 1);
    addBox(-1.7, 2.4, -2.75, 0.08, 1.15, 0.48, '#475569', 'shelves', 1);
    // Reagent bottles on shelves
    addCylinder(-3.6, 2.0, -2.72, 0.11, 0.11, 0.42, 8, '#b45309', 'shelves', 0.95);
    addCylinder(-3.2, 2.0, -2.72, 0.11, 0.11, 0.38, 8, '#0284c7', 'shelves', 0.92);
    addCylinder(-2.75, 2.0, -2.72, 0.11, 0.11, 0.44, 8, '#0d9488', 'shelves', 0.92);
    addCylinder(-2.3, 2.0, -2.72, 0.12, 0.12, 0.40, 8, '#7c3aed', 'shelves', 0.90);
    addCylinder(-3.45, 2.9, -2.72, 0.1, 0.1, 0.36, 8, '#0ea5e9', 'shelves', 0.92);
    addCylinder(-2.95, 2.9, -2.72, 0.1, 0.1, 0.42, 8, '#d97706', 'shelves', 0.95);
    addCylinder(-2.45, 2.9, -2.72, 0.1, 0.1, 0.38, 8, '#10b981', 'shelves', 0.92);
    registerHit('shelves', 'Chemical Shelves', -2.85, 2.45, -2.75, 1.15);

    // 3. Laboratory Equipment & Safety Display Board (back right)
    addBox(2.4, 2.35, -2.98, 2.8, 1.55, 0.08, '#0f172a', 'display-board', 1, '#334155');
    addBox(2.4, 2.35, -2.92, 2.58, 1.33, 0.04, '#132a46', 'display-board', 1, '#38bdf8');
    // Mini status bars on display
    addBox(1.85, 2.65, -2.88, 0.85, 0.28, 0.03, '#06b6d4', 'display-board', 0.95);
    addBox(2.95, 2.65, -2.88, 0.85, 0.28, 0.03, '#10b981', 'display-board', 0.95);
    addBox(2.4, 2.15, -2.88, 1.95, 0.36, 0.03, '#1e3a5f', 'display-board', 0.95);
    registerHit('display-board', 'Lab Safety Display', 2.4, 2.35, -2.92, 1.25);

    // 4. Laboratory Workbench (centerpiece)
    // Legs
    addBox(-3.55, -0.75, -1.25, 0.18, 1.5, 0.18, '#334155', 'workbench', 1);
    addBox(3.55, -0.75, -1.25, 0.18, 1.5, 0.18, '#334155', 'workbench', 1);
    addBox(-3.55, -0.75, 1.25, 0.18, 1.5, 0.18, '#334155', 'workbench', 1);
    addBox(3.55, -0.75, 1.25, 0.18, 1.5, 0.18, '#334155', 'workbench', 1);
    // Under-frame cabinet
    addBox(-2.2, -0.55, 0, 2.2, 0.9, 2.2, '#475569', 'workbench', 1, '#334155');
    addBox(2.2, -0.55, 0, 2.2, 0.9, 2.2, '#475569', 'workbench', 1, '#334155');
    // Epoxy resin workbench top (y = 0.0)
    addBox(0, -0.06, 0, 7.6, 0.16, 3.0, '#1e293b', 'workbench', 1, '#0f172a');
    registerHit('workbench', 'Laboratory Workbench', 0, -0.1, 1.35, 1.0);

    const topY = 0.02;

    // 5. Burette & Retort Stand (back-center-left)
    addShadowDisc(-1.25, topY + 0.005, -0.55, 0.45, 0.35);
    addBox(-1.35, topY + 0.04, -0.62, 0.72, 0.08, 0.48, '#334155', 'burette', 1, '#1e293b');
    addCylinder(-1.55, topY + 0.08, -0.72, 0.035, 0.035, 2.15, 8, '#94a3b8', 'burette', 1);
    addBox(-1.32, topY + 1.35, -0.62, 0.46, 0.06, 0.06, '#64748b', 'burette', 1);
    // Burette glass tube + titrant level
    const burBaseY = sim.titrationActive ? topY + 0.92 : topY + 0.48;
    addCylinder(-1.12, burBaseY, -0.52, 0.055, 0.055, 1.45, 10, '#bae6fd', 'burette', 0.65, '#38bdf8');
    const titrantH = Math.max(0.04, 1.25 * (sim.titrationActive ? sim.buretteLevel : 0.85));
    addCylinder(-1.12, burBaseY + 0.04, -0.52, 0.042, 0.042, titrantH, 8, '#06b6d4', 'burette', 0.78);
    // Stopcock valve indicator
    const cockColor = sim.stopcockOpen ? '#22c55e' : '#ef4444';
    if (sim.stopcockOpen) {
      addBox(-1.04, burBaseY + 0.06, -0.52, 0.04, 0.14, 0.04, cockColor, 'burette', 1);
    } else {
      addBox(-1.04, burBaseY + 0.06, -0.52, 0.14, 0.04, 0.04, cockColor, 'burette', 1);
    }
    // Simulated falling droplet during dispensing burst
    if (sim.titrationActive && sim.dropletY >= 0 && sim.dropletY <= 1) {
      const dy = (burBaseY - 0.04) - sim.dropletY * 0.45;
      addCylinder(-1.12, dy, -0.52, 0.028, 0.016, 0.06, 6, '#22d3ee', 'burette', 0.95);
    }
    registerHit('burette', 'Burette & Stand', -1.2, topY + 1.25, -0.56, 0.75);

    // 6. Conical Flask (Erlenmeyer) — positioned beneath burette during titration
    const flaskX = sim.titrationActive ? -1.12 : -0.35;
    const flaskZ = sim.titrationActive ? -0.52 : 0.25;
    const flaskLiquidH = sim.titrationActive ? 0.16 + 0.24 * sim.flaskLevel : 0.24;
    const flaskLiquidColor = sim.titrationActive ? sim.flaskColor : '#2dd4bf';
    addShadowDisc(flaskX, topY + 0.005, flaskZ, 0.34, 0.28);
    addCylinder(flaskX, topY, flaskZ, 0.28, 0.08, 0.58, 12, '#dbeafe', 'conical-flask', 0.58, '#60a5fa');
    addCylinder(flaskX, topY + 0.58, flaskZ, 0.08, 0.085, 0.24, 10, '#dbeafe', 'conical-flask', 0.62, '#60a5fa');
    addCylinder(flaskX, topY + 0.02, flaskZ, 0.25, 0.15, flaskLiquidH, 10, flaskLiquidColor, 'conical-flask', 0.82);
    registerHit('conical-flask', 'Conical Flask', flaskX, topY + 0.42, flaskZ, 0.48);

    // 7. Beakers (250 mL + 500 mL)
    addShadowDisc(0.55, topY + 0.005, 0.45, 0.36, 0.3);
    addCylinder(0.55, topY, 0.45, 0.24, 0.25, 0.54, 12, '#e0f2fe', 'beaker', 0.58, '#38bdf8');
    addCylinder(0.55, topY + 0.02, 0.45, 0.22, 0.225, 0.32, 10, '#0ea5e9', 'beaker', 0.72);
    // Smaller beaker
    addCylinder(1.02, topY, 0.65, 0.17, 0.18, 0.4, 10, '#e0f2fe', 'beaker', 0.58, '#38bdf8');
    addCylinder(1.02, topY + 0.02, 0.65, 0.15, 0.155, 0.22, 10, '#14b8a6', 'beaker', 0.75);
    registerHit('beaker', 'Beakers', 0.72, topY + 0.3, 0.52, 0.5);

    // 8. Measuring Cylinder
    addShadowDisc(0.15, topY + 0.005, -0.55, 0.22, 0.2);
    addCylinder(0.15, topY, -0.55, 0.18, 0.14, 0.06, 8, '#38bdf8', 'measuring-cylinder', 0.9);
    addCylinder(0.15, topY + 0.06, -0.55, 0.1, 0.1, 0.98, 10, '#e0f2fe', 'measuring-cylinder', 0.56, '#38bdf8');
    addCylinder(0.15, topY + 0.08, -0.55, 0.085, 0.085, 0.62, 10, '#22d3ee', 'measuring-cylinder', 0.74);
    registerHit('measuring-cylinder', 'Measuring Cylinder', 0.15, topY + 0.55, -0.55, 0.45);

    // 9. Test Tube Rack & Test Tubes
    addShadowDisc(-2.35, topY + 0.005, 0.35, 0.56, 0.28);
    addBox(-2.35, topY + 0.05, 0.35, 0.96, 0.08, 0.3, '#b45309', 'test-tube-rack', 1, '#78350f');
    addBox(-2.78, topY + 0.28, 0.35, 0.06, 0.46, 0.24, '#92400e', 'test-tube-rack', 1);
    addBox(-1.92, topY + 0.28, 0.35, 0.06, 0.46, 0.24, '#92400e', 'test-tube-rack', 1);
    addBox(-2.35, topY + 0.48, 0.35, 0.92, 0.05, 0.26, '#b45309', 'test-tube-rack', 1, '#78350f');
    const tubeColors = ['#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
    for (let t = 0; t < 4; t++) {
      const tx = -2.62 + t * 0.18;
      addCylinder(tx, topY + 0.09, 0.35, 0.05, 0.05, 0.64, 8, '#e0f2fe', 'test-tube-rack', 0.6, '#7dd3fc');
      addCylinder(tx, topY + 0.11, 0.35, 0.04, 0.04, 0.34, 8, tubeColors[t], 'test-tube-rack', 0.85);
    }
    registerHit('test-tube-rack', 'Test Tube Rack', -2.35, topY + 0.38, 0.35, 0.62);

    // 10. Volumetric Pipette on Tray
    addShadowDisc(-1.25, topY + 0.005, 0.72, 0.45, 0.16);
    addBox(-1.25, topY + 0.03, 0.72, 0.92, 0.05, 0.24, '#cbd5e1', 'pipette', 1, '#94a3b8');
    addBox(-1.25, topY + 0.09, 0.72, 0.76, 0.04, 0.04, '#bae6fd', 'pipette', 0.85, '#38bdf8');
    addBox(-1.2, topY + 0.09, 0.72, 0.16, 0.075, 0.075, '#7dd3fc', 'pipette', 0.85, '#0284c7');
    addBox(-1.62, topY + 0.09, 0.72, 0.12, 0.08, 0.08, '#ef4444', 'pipette', 0.95);
    registerHit('pipette', 'Pipette', -1.25, topY + 0.12, 0.72, 0.48);

    // 11. Digital Weighing Balance (front right)
    addShadowDisc(2.25, topY + 0.005, 0.38, 0.56, 0.52);
    addBox(2.25, topY + 0.13, 0.38, 0.94, 0.24, 0.84, '#f1f5f9', 'balance', 1, '#cbd5e1');
    addCylinder(2.25, topY + 0.25, 0.32, 0.28, 0.28, 0.04, 12, '#94a3b8', 'balance', 1, '#64748b');
    // Digital front display panel
    addBox(2.25, topY + 0.15, 0.81, 0.58, 0.14, 0.03, '#0f172a', 'balance', 1);
    addBox(2.25, topY + 0.15, 0.83, 0.48, 0.09, 0.01, '#14b8a6', 'balance', 0.95);
    registerHit('balance', 'Digital Balance', 2.25, topY + 0.22, 0.38, 0.62);

    // 12. Digital pH Meter (back right of bench)
    addShadowDisc(1.75, topY + 0.005, -0.58, 0.42, 0.34);
    addBox(1.75, topY + 0.16, -0.58, 0.68, 0.3, 0.54, '#e2e8f0', 'ph-meter', 1, '#94a3b8');
    addBox(1.75, topY + 0.24, -0.34, 0.52, 0.16, 0.08, '#0f172a', 'ph-meter', 1);
    addBox(1.75, topY + 0.24, -0.29, 0.42, 0.10, 0.02, '#38bdf8', 'ph-meter', 0.95);
    // Electrode arm & probe (lowers into sample beaker during pH measurement)
    const armY = sim.phActive && sim.probeImmersed ? topY + 0.74 : topY + 0.92;
    const probeBaseY = sim.phActive && sim.probeImmersed ? topY + 0.14 : topY + 0.46;
    addCylinder(2.05, topY + 0.2, -0.58, 0.025, 0.025, 0.74, 6, '#475569', 'ph-meter', 1);
    addBox(1.88, armY, -0.52, 0.4, 0.04, 0.04, '#475569', 'ph-meter', 1);
    addCylinder(1.72, probeBaseY, -0.18, 0.032, 0.032, 0.48, 8, '#0284c7', 'ph-meter', 0.88);
    if (sim.phActive) {
      addCylinder(1.72, topY, -0.18, 0.18, 0.19, 0.40, 10, '#e0f2fe', 'ph-meter', 0.55, '#38bdf8');
      addCylinder(1.72, topY + 0.02, -0.18, 0.16, 0.165, 0.24, 10, sim.sampleColor, 'ph-meter', 0.78);
    }
    registerHit('ph-meter', 'pH Meter', 1.78, topY + 0.42, -0.46, 0.6);

    // 13. Thermometer (standing in small holder front-center-right)
    addShadowDisc(1.25, topY + 0.005, -0.18, 0.18, 0.18);
    addCylinder(1.25, topY, -0.18, 0.12, 0.1, 0.14, 8, '#475569', 'thermometer', 1);
    addCylinder(1.25, topY + 0.14, -0.18, 0.035, 0.035, 0.92, 8, '#f8fafc', 'thermometer', 0.85, '#94a3b8');
    addCylinder(1.25, topY + 0.14, -0.18, 0.05, 0.05, 0.1, 8, '#ef4444', 'thermometer', 1);
    addCylinder(1.25, topY + 0.24, -0.18, 0.018, 0.018, 0.52, 6, '#ef4444', 'thermometer', 1);
    registerHit('thermometer', 'Thermometer', 1.25, topY + 0.55, -0.18, 0.42);

    // 14. Solubility vs Temperature Beaker & Thermal Plate (when solubilityActive)
    if (sim.solubilityActive) {
      const plateColor = sim.tempNorm > 0.55 ? '#ef4444' : sim.tempNorm < 0.25 ? '#38bdf8' : '#64748b';
      addBox(0.0, topY + 0.04, 0.55, 0.86, 0.08, 0.86, '#334155', 'beaker', 1, plateColor);
      addCylinder(0.0, topY + 0.08, 0.55, 0.30, 0.31, 0.72, 12, '#e0f2fe', 'beaker', 0.52, '#38bdf8');
      addCylinder(0.0, topY + 0.10, 0.55, 0.28, 0.285, 0.48, 12, sim.solColor, 'beaker', 0.78);
      if (sim.precipitateFrac > 0.01) {
        const cryH = 0.04 + 0.16 * Math.min(1, sim.precipitateFrac);
        addCylinder(0.0, topY + 0.09, 0.55, 0.27, 0.22, cryH, 10, '#f8fafc', 'beaker', 0.95, '#cbd5e1');
      }
    }

    // 15. Galvanic Cell Half-Cells, Salt Bridge & External Circuit (when galvanicActive)
    if (sim.galvanicActive) {
      // Left half-cell beaker
      addCylinder(-0.62, topY, 0.55, 0.28, 0.29, 0.62, 12, '#e0f2fe', 'beaker', 0.55, '#38bdf8');
      addCylinder(-0.62, topY + 0.02, 0.55, 0.26, 0.265, 0.42, 10, sim.leftSolColor, 'beaker', 0.75);
      // Right half-cell beaker
      addCylinder(0.62, topY, 0.55, 0.28, 0.29, 0.62, 12, '#e0f2fe', 'beaker', 0.55, '#38bdf8');
      addCylinder(0.62, topY + 0.02, 0.55, 0.26, 0.265, 0.42, 10, sim.rightSolColor, 'beaker', 0.75);
      // Electrodes
      addBox(-0.75, topY + 0.46, 0.55, 0.09, 0.66, 0.04, sim.leftMetalColor, 'beaker', 1, '#334155');
      addBox(0.75, topY + 0.46, 0.55, 0.09, 0.66, 0.04, sim.rightMetalColor, 'beaker', 1, '#334155');
      // Salt bridge (inverted U-tube)
      addCylinder(-0.46, topY + 0.34, 0.55, 0.045, 0.045, 0.44, 8, '#f1f5f9', 'beaker', 0.92, '#94a3b8');
      addCylinder(0.46, topY + 0.34, 0.55, 0.045, 0.045, 0.44, 8, '#f1f5f9', 'beaker', 0.92, '#94a3b8');
      addBox(0.0, topY + 0.78, 0.55, 1.0, 0.08, 0.08, '#f1f5f9', 'beaker', 0.95, '#94a3b8');
      // External circuit wire & voltmeter box
      addBox(0.0, topY + 1.08, 0.55, 1.54, 0.03, 0.03, '#22d3ee', 'display-board', 1);
      addBox(0.0, topY + 1.08, 0.55, 0.36, 0.20, 0.14, '#0f172a', 'display-board', 1, '#38bdf8');
      if (sim.electronFlow !== 'none') {
        const dir = sim.electronFlow === 'left-to-right' ? 1 : -1;
        const ex = dir * (-0.55 + (sim.electronStep % 5) * 0.27);
        addBox(ex, topY + 1.14, 0.55, 0.08, 0.06, 0.06, '#facc15', 'display-board', 1);
      }
    }
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    // Bright scientific ambient gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#eef4fb');
    grad.addColorStop(0.65, '#dce8f5');
    grad.addColorStop(1, '#c5d6ea');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    buildLabScene();

    // Sort back-to-front
    faces.sort((a, b) => b.z - a.z);

    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      if (f.type === 'shadow') {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, Math.max(4, f.rx), Math.max(2, f.rz), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      const isSelected = selectedId && f.id === selectedId;
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let j = 1; j < f.pts.length; j++) {
        ctx.lineTo(f.pts[j].x, f.pts[j].y);
      }
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2.0;
        ctx.stroke();
      } else if (f.strokeColor) {
        ctx.strokeStyle = f.strokeColor;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw subtle interactive pins / selected highlight ring
    if (selectedId) {
      const target = hitTargets.find((t) => t.id === selectedId);
      if (target) {
        ctx.save();
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(target.x, target.y, Math.min(44, target.r * 0.72), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Floating pill label
        const label = target.label;
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const tw = ctx.measureText(label).width;
        const pw = tw + 18;
        const ph = 24;
        const px = Math.max(8, Math.min(width - pw - 8, target.x - pw / 2));
        const py = Math.max(10, target.y - Math.min(48, target.r * 0.75) - 26);

        ctx.fillStyle = 'rgba(8, 19, 38, 0.9)';
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 12);
        ctx.fill();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
        ctx.restore();
      }
    }
  }

  function pickAt(clientX, clientY) {
    // Sort closest to camera first, find within hit radius
    const candidates = hitTargets
      .map((t) => {
        const dx = clientX - t.x;
        const dy = clientY - t.y;
        const d = Math.hypot(dx, dy);
        return { t, d };
      })
      .filter((c) => c.d <= c.t.r)
      .sort((a, b) => a.t.z - b.t.z);

    if (candidates.length > 0) {
      selectedId = candidates[0].t.id;
      render();
      postRN({ type: 'select', id: selectedId });
    } else if (selectedId !== null) {
      selectedId = null;
      render();
      postRN({ type: 'select', id: null });
    }
  }

  // Touch & Pointer controls
  let dragStart = null;
  let movedDist = 0;
  let lastPinchDist = null;

  canvas.addEventListener('touchstart', function(e) {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      dragStart = { x: t.clientX, y: t.clientY, yaw: cam.yaw, pitch: cam.pitch };
      movedDist = 0;
      lastPinchDist = null;
    } else if (e.touches.length === 2) {
      dragStart = null;
      lastPinchDist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', function(e) {
    if (e.touches.length === 1 && dragStart) {
      const t = e.touches[0];
      const dx = t.clientX - dragStart.x;
      const dy = t.clientY - dragStart.y;
      movedDist = Math.max(movedDist, Math.hypot(dx, dy));
      cam.yaw = dragStart.yaw - dx * 0.0085;
      cam.pitch = Math.max(0.08, Math.min(1.05, dragStart.pitch + dy * 0.0065));
      render();
    } else if (e.touches.length === 2 && lastPinchDist) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = lastPinchDist - dist;
      cam.dist = Math.max(6.5, Math.min(18.5, cam.dist + delta * 0.025));
      lastPinchDist = dist;
      render();
    }
  }, { passive: true });

  canvas.addEventListener('touchend', function(e) {
    if (dragStart && movedDist < 8 && e.changedTouches.length === 1) {
      const t = e.changedTouches[0];
      pickAt(t.clientX, t.clientY);
    }
    if (e.touches.length === 0) {
      dragStart = null;
      lastPinchDist = null;
    }
  }, { passive: true });

  // Mouse support for desktop/web preview
  let mouseDown = false;
  canvas.addEventListener('mousedown', function(e) {
    mouseDown = true;
    dragStart = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch };
    movedDist = 0;
  });
  window.addEventListener('mousemove', function(e) {
    if (!mouseDown || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    movedDist = Math.max(movedDist, Math.hypot(dx, dy));
    cam.yaw = dragStart.yaw - dx * 0.0085;
    cam.pitch = Math.max(0.08, Math.min(1.05, dragStart.pitch + dy * 0.0065));
    render();
  });
  window.addEventListener('mouseup', function(e) {
    if (mouseDown && dragStart && movedDist < 6) {
      pickAt(e.clientX, e.clientY);
    }
    mouseDown = false;
    dragStart = null;
  });
  canvas.addEventListener('wheel', function(e) {
    e.preventDefault();
    cam.dist = Math.max(6.5, Math.min(18.5, cam.dist + e.deltaY * 0.01));
    render();
  }, { passive: false });

  // Commands from React Native
  window.labCmd = function(action, payload) {
    if (action === 'zoomIn') {
      cam.dist = Math.max(6.5, cam.dist - 1.4);
      render();
    } else if (action === 'zoomOut') {
      cam.dist = Math.min(18.5, cam.dist + 1.4);
      render();
    } else if (action === 'resetCamera') {
      cam = { ...DEFAULT_CAM };
      render();
    } else if (action === 'selectApparatus') {
      selectedId = payload || null;
      render();
    } else if (action === 'resetEnv') {
      cam = { ...DEFAULT_CAM };
      selectedId = null;
      sim = { ...DEFAULT_SIM };
      if (dropTimer) { clearInterval(dropTimer); dropTimer = null; }
      if (electronTimer) { clearInterval(electronTimer); electronTimer = null; }
      render();
    } else if (action === 'setTitrationState' && payload) {
      sim.titrationActive = !!payload.active;
      sim.phActive = false;
      sim.solubilityActive = false;
      sim.galvanicActive = false;
      if (electronTimer) { clearInterval(electronTimer); electronTimer = null; }
      if (typeof payload.buretteLevel === 'number') sim.buretteLevel = payload.buretteLevel;
      if (typeof payload.flaskLevel === 'number') sim.flaskLevel = payload.flaskLevel;
      if (typeof payload.flaskColor === 'string') sim.flaskColor = payload.flaskColor;
      sim.stopcockOpen = !!payload.stopcockOpen;
      if (payload.animateDrop) {
        if (dropTimer) clearInterval(dropTimer);
        sim.dropletY = 0.0;
        let step = 0;
        dropTimer = setInterval(function() {
          step++;
          sim.dropletY = step / 6;
          render();
          if (step >= 6) {
            clearInterval(dropTimer);
            dropTimer = null;
            sim.dropletY = -1;
            render();
          }
        }, 55);
      } else {
        render();
      }
    } else if (action === 'setPhState' && payload) {
      sim.phActive = !!payload.active;
      sim.titrationActive = false;
      sim.solubilityActive = false;
      sim.galvanicActive = false;
      if (electronTimer) { clearInterval(electronTimer); electronTimer = null; }
      sim.probeImmersed = !!payload.probeImmersed;
      if (typeof payload.sampleColor === 'string') sim.sampleColor = payload.sampleColor;
      render();
    } else if (action === 'setSolubilityState' && payload) {
      sim.solubilityActive = !!payload.active;
      sim.titrationActive = false;
      sim.phActive = false;
      sim.galvanicActive = false;
      if (electronTimer) { clearInterval(electronTimer); electronTimer = null; }
      if (typeof payload.solutionColor === 'string') sim.solColor = payload.solutionColor;
      if (typeof payload.precipitateFraction === 'number') sim.precipitateFrac = payload.precipitateFraction;
      if (typeof payload.tempNorm === 'number') sim.tempNorm = payload.tempNorm;
      render();
    } else if (action === 'setGalvanicState' && payload) {
      sim.galvanicActive = !!payload.active;
      sim.titrationActive = false;
      sim.phActive = false;
      sim.solubilityActive = false;
      if (typeof payload.leftColor === 'string') sim.leftSolColor = payload.leftColor;
      if (typeof payload.rightColor === 'string') sim.rightSolColor = payload.rightColor;
      if (typeof payload.leftMetalColor === 'string') sim.leftMetalColor = payload.leftMetalColor;
      if (typeof payload.rightMetalColor === 'string') sim.rightMetalColor = payload.rightMetalColor;
      sim.electronFlow = payload.electronFlow || 'none';
      if (electronTimer) { clearInterval(electronTimer); electronTimer = null; }
      if (sim.galvanicActive && sim.electronFlow !== 'none') {
        let count = 0;
        electronTimer = setInterval(function() {
          sim.electronStep = (sim.electronStep + 1) % 5;
          count++;
          render();
          if (count >= 6) {
            clearInterval(electronTimer);
            electronTimer = null;
          }
        }, 160);
      } else {
        render();
      }
    }
  };

  window.addEventListener('resize', resize);
  resize();
  postRN({ type: 'ready' });
})();
</script>
</body>
</html>`;
}
