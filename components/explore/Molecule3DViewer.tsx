import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { WebViewProps } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import { useChemLabTheme } from '@/context/ThemeContext';
import { MoleculeRecord } from '@/data/moleculesData';

const TypedWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView> }
>;

type RepMode = 'ball-stick' | 'space-fill' | 'wireframe';

interface Molecule3DViewerProps {
  molecule: MoleculeRecord;
}

export function Molecule3DViewer({ molecule }: Molecule3DViewerProps) {
  const { theme } = useChemLabTheme();
  const webViewRef = useRef<WebView>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [rep, setRep] = useState<RepMode>('ball-stick');
  const [showLabels, setShowLabels] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const html = useMemo(() => {
    const atomsJson = JSON.stringify(molecule.atoms);
    const bondsJson = JSON.stringify(molecule.bonds);
    const bgColor = theme.mode === 'dark' ? '#081426' : '#E2E8F0';
    const labelColor = theme.mode === 'dark' ? '#F8FAFC' : '#0F172A';

    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      overflow: hidden; background: ${bgColor};
      touch-action: none; user-select: none; -webkit-user-select: none;
      font-family: -apple-system, Roboto, sans-serif;
    }
    canvas { display: block; width: 100%; height: 100%; touch-action: none; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script>
    const rawAtoms = ${atomsJson};
    const bonds = ${bondsJson};
    const COLORS = {
      C: '#22D3EE', H: '#E2E8F0', D: '#CBD5E1', N: '#3B82F6', O: '#FB7185',
      S: '#FBBF24', P: '#F59E0B', F: '#A3E635', Cl: '#10B981', Br: '#FB923C',
      I: '#C084FC', B: '#F472B6', Fe: '#F97316', Pt: '#94A3B8', Na: '#A78BFA',
      K: '#A78BFA', Cu: '#F59E0B', Zn: '#60A5FA', Xe: '#38BDF8'
    };
    const RADII = {
      C: 15, H: 10, D: 10, N: 15, O: 15, S: 19, P: 18, F: 13, Cl: 17,
      Br: 19, I: 21, B: 14, Fe: 20, Pt: 21, Na: 18, K: 20, Cu: 19, Zn: 19, Xe: 21
    };

    // Center and normalize coordinates so every molecule fits cleanly in the 3D viewport
    let cx = 0, cy = 0, cz = 0;
    rawAtoms.forEach(a => { cx += a.x; cy += a.y; cz += a.z; });
    const n = rawAtoms.length || 1;
    cx /= n; cy /= n; cz /= n;
    let maxR = 0;
    rawAtoms.forEach(a => {
      const d = Math.hypot(a.x - cx, a.y - cy, a.z - cz);
      if (d > maxR) maxR = d;
    });
    const normScale = maxR > 0.01 ? 1.8 / maxR : 1.0;
    const atoms = rawAtoms.map(a => ({
      id: a.id,
      element: a.element,
      x: (a.x - cx) * normScale,
      y: (a.y - cy) * normScale,
      z: (a.z - cz) * normScale,
    }));

    // 3x3 rotation matrix (gimbal-lock-free continuous 360-degree rotation)
    let rotMat = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1]
    ];
    function mulMat(A, B) {
      const R = [[0,0,0],[0,0,0],[0,0,0]];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          R[i][j] = A[i][0]*B[0][j] + A[i][1]*B[1][j] + A[i][2]*B[2][j];
        }
      }
      return R;
    }
    function rotateBy(dxAngle, dyAngle) {
      const cy = Math.cos(dxAngle), sy = Math.sin(dxAngle);
      const cx = Math.cos(dyAngle), sx = Math.sin(dyAngle);
      const Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
      const Rx = [[1, 0, 0], [0, cx, -sx], [0, sx, cx]];
      rotMat = mulMat(Rx, mulMat(Ry, rotMat));
    }
    rotateBy(0.45, 0.35);

    let zoom = 1.0, rep = '${rep}', labels = ${showLabels ? 'true' : 'false'};
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    let rafPending = false;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    }
    window.addEventListener('resize', resize);

    function project(a) {
      const x1 = rotMat[0][0]*a.x + rotMat[0][1]*a.y + rotMat[0][2]*a.z;
      const y1 = rotMat[1][0]*a.x + rotMat[1][1]*a.y + rotMat[1][2]*a.z;
      const z1 = rotMat[2][0]*a.x + rotMat[2][1]*a.y + rotMat[2][2]*a.z;
      const baseDim = Math.min(window.innerWidth, window.innerHeight);
      const camDist = 6.5;
      const depth = Math.max(1.8, camDist - z1);
      const scale = (baseDim * 0.24) * zoom * (camDist / depth);
      return {
        x: window.innerWidth / 2 + x1 * scale,
        y: window.innerHeight / 2 - y1 * scale,
        z: z1,
        scale
      };
    }

    function scheduleDraw() {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        draw();
      });
    }

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const pts = atoms.map(a => ({ atom: a, p: project(a) }));
      const ptsById = {};
      pts.forEach(item => { ptsById[item.atom.id] = item.p; });

      if (rep !== 'space-fill') {
        bonds.forEach(b => {
          const p1 = ptsById[b.from];
          const p2 = ptsById[b.to];
          if (!p1 || !p2) return;
          ctx.strokeStyle = b.order >= 2 ? 'rgba(34,211,238,0.85)' : 'rgba(184,199,218,0.78)';
          ctx.lineWidth = rep === 'wireframe' ? 2 : (b.order >= 2 ? 4.5 : 3);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      }

      const sorted = [...pts].sort((a, b) => a.p.z - b.p.z);
      const densityFactor = atoms.length > 24 ? 0.72 : atoms.length > 12 ? 0.85 : 1.0;
      sorted.forEach(({ atom, p }) => {
        const baseR = (RADII[atom.element] || 15) * densityFactor;
        const r = rep === 'space-fill'
          ? baseR * 2.05 * zoom
          : rep === 'wireframe'
          ? 4.5
          : baseR * zoom * 0.92;
        const color = COLORS[atom.element] || '#2DD4BF';

        const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, color);
        grad.addColorStop(1, '#0B1629');

        ctx.fillStyle = rep === 'wireframe' ? color : grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, r), 0, Math.PI * 2);
        ctx.fill();

        if (labels && rep !== 'space-fill') {
          ctx.fillStyle = '${labelColor}';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(atom.element, p.x, p.y - r - 4);
        }
      });
    }

    // Touch rotation + pinch-to-zoom for Android/iOS
    let touchMode = null;
    let lastX = 0, lastY = 0, lastPinchDist = 0;

    canvas.addEventListener('touchstart', e => {
      e.preventDefault();
      if (e.touches.length === 1) {
        touchMode = 'rotate';
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        touchMode = 'pinch';
        lastPinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', e => {
      e.preventDefault();
      if (touchMode === 'rotate' && e.touches.length === 1) {
        const dx = e.touches[0].clientX - lastX;
        const dy = e.touches[0].clientY - lastY;
        rotateBy(dx * 0.011, dy * 0.011);
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        scheduleDraw();
      } else if (touchMode === 'pinch' && e.touches.length === 2) {
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        if (lastPinchDist > 0) {
          zoom = Math.max(0.45, Math.min(2.8, zoom * (dist / lastPinchDist)));
          scheduleDraw();
        }
        lastPinchDist = dist;
      }
    }, { passive: false });

    canvas.addEventListener('touchend', e => {
      if (e.touches.length === 0) touchMode = null;
      else if (e.touches.length === 1) {
        touchMode = 'rotate';
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    });

    // Mouse / Pointer support for Web
    let mouseDown = false;
    canvas.addEventListener('mousedown', e => { mouseDown = true; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('mousemove', e => {
      if (!mouseDown) return;
      rotateBy((e.clientX - lastX) * 0.011, (e.clientY - lastY) * 0.011);
      lastX = e.clientX; lastY = e.clientY;
      scheduleDraw();
    });
    window.addEventListener('mouseup', () => { mouseDown = false; });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      zoom = Math.max(0.45, Math.min(2.8, zoom * (e.deltaY < 0 ? 1.08 : 0.92)));
      scheduleDraw();
    }, { passive: false });

    window.handleCommand = function(cmd) {
      if (cmd.type === 'zoomIn') zoom = Math.min(2.8, zoom + 0.22);
      if (cmd.type === 'zoomOut') zoom = Math.max(0.45, zoom - 0.22);
      if (cmd.type === 'reset') {
        rotMat = [[1,0,0],[0,1,0],[0,0,1]];
        rotateBy(0.45, 0.35);
        zoom = 1.0;
      }
      if (cmd.type === 'rep') rep = cmd.value;
      if (cmd.type === 'labels') labels = cmd.value;
      scheduleDraw();
    };

    window.addEventListener('message', function(ev) {
      try {
        const cmd = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        if (cmd && cmd.type) window.handleCommand(cmd);
      } catch {}
    });

    resize();
  </script>
</body>
</html>`;
  }, [molecule, theme.mode]);

  const sendCmd = (cmd: object) => {
    if (Platform.OS === 'web') {
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify(cmd), '*');
    } else {
      webViewRef.current?.injectJavaScript(`window.handleCommand(${JSON.stringify(cmd)}); true;`);
    }
  };

  return (
    <View style={styles.wrap}>
      {/* Representation Chips */}
      <View style={styles.repRow}>
        {(
          [
            { id: 'ball-stick', label: 'Ball & Stick' },
            { id: 'space-fill', label: 'Space-Fill' },
            { id: 'wireframe', label: 'Wireframe' },
          ] as { id: RepMode; label: string }[]
        ).map((item) => {
          const active = rep === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                setRep(item.id);
                sendCmd({ type: 'rep', value: item.id });
              }}
              style={[
                styles.repChip,
                {
                  backgroundColor: active
                    ? theme.colors.primarySoft
                    : theme.colors.surfaceElevated,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Text
                style={[
                  theme.typography.label,
                  { color: active ? theme.colors.primary : theme.colors.textSecondary },
                ]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Camera Controls */}
      <View style={styles.toolbar}>
        <View style={styles.btnGroup}>
          <Pressable
            onPress={() => sendCmd({ type: 'zoomIn' })}
            accessibilityLabel="Zoom in 3D"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="add" size={18} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => sendCmd({ type: 'zoomOut' })}
            accessibilityLabel="Zoom out 3D"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="remove" size={18} color={theme.colors.text} />
          </Pressable>
          <Pressable
            onPress={() => sendCmd({ type: 'reset' })}
            accessibilityLabel="Reset 3D camera"
            style={[
              styles.toolBtn,
              { backgroundColor: theme.colors.surfaceElevated, borderColor: theme.colors.border },
            ]}>
            <Ionicons name="refresh" size={16} color={theme.colors.primary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => {
            const next = !showLabels;
            setShowLabels(next);
            sendCmd({ type: 'labels', value: next });
          }}
          style={[
            styles.labelToggle,
            {
              backgroundColor: showLabels
                ? theme.colors.primarySoft
                : theme.colors.surfaceElevated,
              borderColor: showLabels ? theme.colors.primary : theme.colors.border,
            },
          ]}>
          <Text
            style={[
              theme.typography.label,
              { color: showLabels ? theme.colors.primary : theme.colors.textSecondary },
            ]}>
            {showLabels ? 'Labels: ON' : 'Labels: OFF'}
          </Text>
        </Pressable>
      </View>

      {/* 3D WebView Canvas */}
      <View
        style={[
          styles.webviewWrap,
          {
            borderColor: theme.colors.glassBorder,
            backgroundColor: theme.colors.backgroundSecondary,
          },
        ]}>
        {molecule.atoms.length === 0 ? (
          <View style={styles.centerState}>
            <Ionicons name="cube-outline" size={26} color={theme.colors.textMuted} />
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 8, textAlign: 'center' }]}>
              3D coordinates unavailable for this entry.
            </Text>
          </View>
        ) : loadError ? (
          <View style={styles.centerState}>
            <Ionicons name="alert-circle-outline" size={26} color={theme.colors.error} />
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 8 }]}>
              Unable to initialize 3D WebView renderer on this device.
            </Text>
          </View>
        ) : Platform.OS === 'web' ? (
          <iframe
            ref={(el) => {
              iframeRef.current = el;
            }}
            srcDoc={html}
            title={`3D Structure - ${molecule.commonName}`}
            onLoad={() => setLoading(false)}
            style={{ width: '100%', height: '100%', border: 'none', backgroundColor: 'transparent' }}
          />
        ) : (
          <TypedWebView
            ref={webViewRef}
            source={{ html }}
            style={{ flex: 1, backgroundColor: 'transparent' }}
            scrollEnabled={false}
            nestedScrollEnabled={false}
            overScrollMode="never"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setLoadError(true);
            }}
          />
        )}

        {loading && !loadError && molecule.atoms.length > 0 ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={[theme.typography.label, { color: theme.colors.textSecondary, marginTop: 6 }]}>
              Initializing 3D view...
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
        Drag to rotate 360° · Pinch to zoom · {molecule.geometry}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  repRow: {
    flexDirection: 'row',
    gap: 8,
  },
  repChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelToggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  webviewWrap: {
    height: 290,
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6, 11, 24, 0.55)',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
});
