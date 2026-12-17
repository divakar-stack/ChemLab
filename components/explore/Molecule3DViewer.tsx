import React, { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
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

  const [rep, setRep] = useState<RepMode>('ball-stick');
  const [showLabels, setShowLabels] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const html = useMemo(() => {
    const atomsJson = JSON.stringify(molecule.atoms);
    const bondsJson = JSON.stringify(molecule.bonds);
    const bgColor = theme.mode === 'dark' ? '#070E1F' : '#E2E8F0';
    const labelColor = theme.mode === 'dark' ? '#F8FAFC' : '#0F172A';

    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: ${bgColor}; touch-action: none; font-family: -apple-system, Roboto, sans-serif; }
    canvas { display: block; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <canvas id="c"></canvas>
  <script>
    const atoms = ${atomsJson};
    const bonds = ${bondsJson};
    const COLORS = { C: '#22D3EE', H: '#E2E8F0', N: '#60A5FA', O: '#FB7185', S: '#FBBF24' };
    const RADII = { C: 16, H: 11, N: 16, O: 16, S: 20 };

    let rotX = 0.35, rotY = 0.45, zoom = 1.0, rep = '${rep}', labels = ${showLabels ? 'true' : 'false'};
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    window.addEventListener('resize', resize);

    function project(a) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const x1 = a.x * cy - a.z * sy;
      const z1 = a.x * sy + a.z * cy;
      const y2 = a.y * cx - z1 * sx;
      const z2 = a.y * sx + z1 * cx;
      const scale = 54 * zoom * (4.5 / (4.5 - z2 * 0.4));
      return {
        x: window.innerWidth / 2 + x1 * scale,
        y: window.innerHeight / 2 - y2 * scale,
        z: z2,
        scale
      };
    }

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const pts = atoms.map(a => ({ atom: a, p: project(a) }));

      if (rep !== 'space-fill') {
        bonds.forEach(b => {
          const p1 = pts[b.from]?.p;
          const p2 = pts[b.to]?.p;
          if (!p1 || !p2) return;
          ctx.strokeStyle = 'rgba(148,163,184,0.75)';
          ctx.lineWidth = rep === 'wireframe' ? 2 : (b.order >= 2 ? 5 : 3.5);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        });
      }

      const sorted = [...pts].sort((a, b) => a.p.z - b.p.z);
      sorted.forEach(({ atom, p }) => {
        const baseR = RADII[atom.element] || 15;
        const r = rep === 'space-fill' ? baseR * 2.15 * zoom : rep === 'wireframe' ? 5 : baseR * zoom * 0.9;
        const color = COLORS[atom.element] || '#2DD4BF';

        const grad = ctx.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, r * 0.1, p.x, p.y, r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, color);
        grad.addColorStop(1, '#0F172A');

        ctx.fillStyle = rep === 'wireframe' ? color : grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (labels) {
          ctx.fillStyle = '${labelColor}';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(atom.element, p.x, p.y - r - 4);
        }
      });
    }

    let dragging = false, lx = 0, ly = 0;
    canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointermove', e => {
      if (!dragging) return;
      rotY += (e.clientX - lx) * 0.012;
      rotX += (e.clientY - ly) * 0.012;
      lx = e.clientX; ly = e.clientY;
      draw();
    });
    window.addEventListener('pointerup', () => { dragging = false; });

    window.handleCommand = function(cmd) {
      if (cmd.type === 'zoomIn') zoom = Math.min(2.4, zoom + 0.2);
      if (cmd.type === 'zoomOut') zoom = Math.max(0.5, zoom - 0.2);
      if (cmd.type === 'reset') { rotX = 0.35; rotY = 0.45; zoom = 1.0; }
      if (cmd.type === 'rep') rep = cmd.value;
      if (cmd.type === 'labels') labels = cmd.value;
      draw();
    };

    resize();
  </script>
</body>
</html>`;
  }, [molecule, theme.mode]);

  const sendCmd = (cmd: object) => {
    webViewRef.current?.injectJavaScript(`window.handleCommand(${JSON.stringify(cmd)}); true;`);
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
        {loadError ? (
          <View style={styles.centerState}>
            <Ionicons name="alert-circle-outline" size={26} color={theme.colors.error} />
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 8 }]}>
              Unable to initialize 3D WebView renderer on this device.
            </Text>
          </View>
        ) : (
          <TypedWebView
            ref={webViewRef}
            source={{ html }}
            style={{ flex: 1, backgroundColor: 'transparent' }}
            scrollEnabled={false}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setLoadError(true);
            }}
          />
        )}

        {loading && !loadError ? (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={[theme.typography.label, { color: theme.colors.textSecondary, marginTop: 6 }]}>
              Initializing 3D view...
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={[theme.typography.label, { color: theme.colors.textMuted }]}>
        Drag to rotate 3D structure · Geometry: {molecule.geometry} · {molecule.conformerNote}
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
    height: 260,
    borderRadius: 16,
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
