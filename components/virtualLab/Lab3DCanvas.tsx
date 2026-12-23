import React, { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import WebView, { WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import { LAB_APPARATUS } from '@/data/virtualLab/apparatusData';
import { buildLabSceneHtml } from '@/services/virtualLab/labSceneHtml';
import { useChemLabTheme } from '@/context/ThemeContext';

const TypedWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView> }
>;

export interface LabTitrationVisualPayload {
  active: boolean;
  buretteLevel: number;
  flaskLevel: number;
  flaskColor: string;
  stopcockOpen: boolean;
  animateDrop?: boolean;
}

export interface LabPhVisualPayload {
  active: boolean;
  probeImmersed: boolean;
  sampleColor: string;
}

export interface LabSolubilityVisualPayload {
  active: boolean;
  solutionColor: string;
  precipitateFraction: number;
  tempNorm: number;
}

export interface LabGalvanicVisualPayload {
  active: boolean;
  leftColor: string;
  rightColor: string;
  leftMetalColor: string;
  rightMetalColor: string;
  electronFlow: 'left-to-right' | 'right-to-left' | 'none';
}

export interface Lab3DCanvasHandle {
  resetCamera: () => void;
  resetEnvironment: () => void;
  selectApparatus: (id: string | null) => void;
  setTitrationState: (payload: LabTitrationVisualPayload) => void;
  setPhState: (payload: LabPhVisualPayload) => void;
  setSolubilityState: (payload: LabSolubilityVisualPayload) => void;
  setGalvanicState: (payload: LabGalvanicVisualPayload) => void;
}

interface Lab3DCanvasProps {
  selectedApparatusId: string | null;
  onSelectApparatus: (id: string | null) => void;
  height?: number;
}

export const Lab3DCanvas = React.forwardRef<Lab3DCanvasHandle, Lab3DCanvasProps>(
  ({ selectedApparatusId, onSelectApparatus, height = 390 }, ref) => {
    const { theme, hapticsEnabled } = useChemLabTheme();
    const webViewRef = useRef<WebView>(null);
    const [loading, setLoading] = useState(Platform.OS !== 'web');
    const [hasError, setHasError] = useState(false);

    const html = useMemo(() => buildLabSceneHtml(theme.mode === 'dark'), [theme.mode]);

    const sendCmd = (action: string, payload?: unknown) => {
      if (Platform.OS === 'web' || hasError) return;
      const arg = payload === undefined ? 'undefined' : JSON.stringify(payload);
      webViewRef.current?.injectJavaScript(
        `window.labCmd && window.labCmd(${JSON.stringify(action)}, ${arg}); true;`
      );
    };

    useImperativeHandle(ref, () => ({
      resetCamera: () => sendCmd('resetCamera'),
      resetEnvironment: () => sendCmd('resetEnv'),
      selectApparatus: (id: string | null) => sendCmd('selectApparatus', id),
      setTitrationState: (payload: LabTitrationVisualPayload) =>
        sendCmd('setTitrationState', payload),
      setPhState: (payload: LabPhVisualPayload) => sendCmd('setPhState', payload),
      setSolubilityState: (payload: LabSolubilityVisualPayload) =>
        sendCmd('setSolubilityState', payload),
      setGalvanicState: (payload: LabGalvanicVisualPayload) =>
        sendCmd('setGalvanicState', payload),
    }));

    useEffect(() => {
      sendCmd('selectApparatus', selectedApparatusId);
    }, [selectedApparatusId]);

    useEffect(() => {
      return () => {
        sendCmd('resetEnv');
      };
    }, []);

    const triggerHaptic = () => {
      if (hapticsEnabled && Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => undefined);
      }
    };

    const handleMessage = (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);
        if (data.type === 'ready') {
          setLoading(false);
        } else if (data.type === 'select') {
          triggerHaptic();
          onSelectApparatus(data.id ?? null);
        }
      } catch {
        // Ignore malformed bridge messages
      }
    };

    const showFallback = hasError || Platform.OS === 'web';

    return (
      <View
        style={[
          styles.container,
          {
            height,
            backgroundColor: theme.mode === 'dark' ? '#081326' : '#dfe9f5',
            borderColor: theme.colors.border,
          },
        ]}
      >
        {!showFallback ? (
          <TypedWebView
            ref={webViewRef}
            source={{ html }}
            style={styles.webview}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled={false}
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setHasError(true);
            }}
            onMessage={handleMessage}
          />
        ) : (
          <View style={styles.fallbackContainer}>
            <View style={styles.fallbackHeader}>
              <Ionicons name="cube-outline" size={18} color={theme.colors.primary} />
              <Text style={[styles.fallbackTitle, { color: theme.colors.text }]}>
                {hasError
                  ? '3D View Unavailable — Interactive Apparatus Grid'
                  : 'Interactive Apparatus Grid (Web Preview)'}
              </Text>
            </View>
            <ScrollView
              contentContainerStyle={styles.fallbackGrid}
              showsVerticalScrollIndicator={false}
            >
              {LAB_APPARATUS.map((item) => {
                const active = item.id === selectedApparatusId;
                if (Platform.OS === 'web') {
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        onSelectApparatus(active ? null : item.id);
                      }}
                      style={{
                        minWidth: 105,
                        minHeight: 58,
                        borderRadius: 12,
                        border: `1px solid ${active ? theme.colors.primary : theme.colors.border}`,
                        background: active
                          ? `${theme.colors.primary}24`
                          : theme.colors.surfaceElevated,
                        color: theme.colors.text,
                        cursor: 'pointer',
                        textAlign: 'left',
                        padding: 8,
                      }}>
                      <div style={{ color: item.accentColor, fontWeight: 800 }}>
                        {item.shortLabel}
                      </div>
                      <div style={{ color: theme.colors.textMuted, fontSize: 11 }}>
                        {item.category}
                      </div>
                    </button>
                  );
                }
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => {
                      triggerHaptic();
                      onSelectApparatus(active ? null : item.id);
                    }}
                    style={[
                      styles.fallbackCard,
                      {
                        backgroundColor: active
                          ? `${theme.colors.primary}24`
                          : theme.colors.surfaceElevated,
                        borderColor: active ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[styles.fallbackDot, { backgroundColor: item.accentColor }]}
                    />
                    <Text
                      style={[styles.fallbackCardTitle, { color: theme.colors.text }]}
                      numberOfLines={1}
                    >
                      {item.shortLabel}
                    </Text>
                    <Text
                      style={[styles.fallbackCardCat, { color: theme.colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {item.category}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {loading && !showFallback && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Initializing 3D Laboratory...</Text>
          </View>
        )}

        {/* Top-left gesture hint */}
        {!showFallback && !loading && (
          <View style={styles.hintPill}>
            <Ionicons name="hand-left-outline" size={13} color="#e2e8f0" />
            <Text style={styles.hintText}>Drag to rotate · Pinch to zoom · Tap equipment</Text>
          </View>
        )}

        {/* Camera Controls */}
        {!showFallback && (
          <View style={styles.controlsCol}>
            <Pressable
              accessibilityLabel="Zoom in"
              onPress={() => {
                triggerHaptic();
                sendCmd('zoomIn');
              }}
              style={styles.controlBtn}
            >
              <Ionicons name="add" size={18} color="#f8fafc" />
            </Pressable>
            <Pressable
              accessibilityLabel="Zoom out"
              onPress={() => {
                triggerHaptic();
                sendCmd('zoomOut');
              }}
              style={styles.controlBtn}
            >
              <Ionicons name="remove" size={18} color="#f8fafc" />
            </Pressable>
            <Pressable
              accessibilityLabel="Reset camera"
              onPress={() => {
                triggerHaptic();
                sendCmd('resetCamera');
              }}
              style={styles.controlBtn}
            >
              <Ionicons name="locate-outline" size={17} color="#22d3ee" />
            </Pressable>
          </View>
        )}
      </View>
    );
  }
);

Lab3DCanvas.displayName = 'Lab3DCanvas';

const styles = StyleSheet.create({
  container: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8, 19, 38, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '600',
  },
  hintPill: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(8, 19, 38, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  hintText: {
    color: '#e2e8f0',
    fontSize: 11,
    fontWeight: '500',
  },
  controlsCol: {
    position: 'absolute',
    right: 10,
    bottom: 12,
    gap: 8,
  },
  controlBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(8, 19, 38, 0.84)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackContainer: {
    flex: 1,
    padding: 12,
  },
  fallbackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  fallbackTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  fallbackGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fallbackCard: {
    width: '48%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 4,
  },
  fallbackDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  fallbackCardTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  fallbackCardCat: {
    fontSize: 11,
  },
});
