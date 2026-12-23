import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import type { WebViewProps } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';

import { useChemLabTheme } from '@/context/ThemeContext';
import { VIRTUAL_LAB_HTML } from '@/data/lab/virtualLabHtml';
import { LAB_CHEMICALS } from '@/data/virtualLab/chemicalInventoryData';
import { getApparatusById } from '@/data/virtualLab/apparatusData';
import { getRichExperimentById } from '@/data/virtualLab/richExperimentsData';
import { GuidedLabPad } from '@/components/GuidedLabPad';
import {
  DrawerTab,
  LabInventoryDrawer,
} from '@/components/virtualLab/LabInventoryDrawer';
import {
  ContainerChemicalEntry,
  evaluateContainerChemistry,
} from '@/services/reactionEngine';
import type {
  LabApparatus,
  LabChemical,
  LabReactionEntry,
} from '@/types/virtualLab';
import type { GuidedExperimentStep } from '@/types/guidedExperiment';

const TypedWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebView> }
>;

export type VirtualLabExperimentId =
  | 'titration'
  | 'exothermic'
  | 'precipitation'
  | 'sandbox';

export type VirtualLabMode = '3d' | '2d';
type LabContainerId = 'beaker' | 'conical-flask' | 'burette';
type ContainerContents = Record<
  LabContainerId,
  Record<string, { amount: number; unit: LabChemical['unit'] }>
>;

const CONTAINER_CAPACITY_ML: Record<LabContainerId, number> = {
  beaker: 250,
  'conical-flask': 250,
  burette: 50,
};

function buildInitialContainerContents(
  experimentId: VirtualLabExperimentId
): ContainerContents {
  const buretteChemicalId = experimentId === 'precipitation' ? 'ki' : 'naoh';
  return {
    beaker: {},
    'conical-flask': {},
    burette: { [buretteChemicalId]: { amount: 50, unit: 'mL' } },
  };
}

function getContainerVolumeMl(contents: ContainerContents[LabContainerId]): number {
  return Object.values(contents).reduce(
    (volume, entry) =>
      volume + (entry.unit === 'mL' ? entry.amount : entry.unit === 'drops' ? entry.amount * 0.05 : 0),
    0
  );
}

const PRESETS: { id: VirtualLabExperimentId; label: string }[] = [
  { id: 'titration', label: 'Acid-Base Titration' },
  { id: 'exothermic', label: 'Exothermic Reaction' },
  { id: 'precipitation', label: 'Precipitation' },
  { id: 'sandbox', label: 'Free Sandbox' },
];

export function resolveSimPreset(experimentId?: string): VirtualLabExperimentId {
  if (!experimentId) return 'titration';
  if (
    experimentId === 'titration' ||
    experimentId === 'exothermic' ||
    experimentId === 'precipitation' ||
    experimentId === 'sandbox'
  ) {
    return experimentId;
  }
  if (experimentId === 'acid-base-titration' || experimentId === 'ph-measurement') {
    return 'titration';
  }
  if (
    experimentId === 'inorganic-neutralization-salt' ||
    experimentId === 'first-order-kinetics'
  ) {
    return 'exothermic';
  }
  if (experimentId === 'ionic-salt-solubility-curves') {
    return 'precipitation';
  }
  return 'sandbox';
}

function buildInitialInventory(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const c of LAB_CHEMICALS) {
    map[c.id] = c.initialInventoryQty;
  }
  return map;
}

export function VirtualLabWebView({
  initialExperiment = 'titration',
  initialApparatusId,
  initialMode = '3d',
  showBackToCatalog = false,
  onBackToCatalog,
}: {
  initialExperiment?: string;
  initialApparatusId?: string;
  initialMode?: VirtualLabMode;
  showBackToCatalog?: boolean;
  onBackToCatalog?: () => void;
}) {
  const { theme } = useChemLabTheme();
  const webViewRef = useRef<WebView>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const [activeRichId, setActiveRichId] = useState<string>(initialExperiment);
  const [experimentId, setExperimentId] = useState<VirtualLabExperimentId>(() =>
    resolveSimPreset(initialExperiment)
  );
  const [mode, setMode] = useState<VirtualLabMode>(initialMode);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('chemicals');
  const [guidedVisible, setGuidedVisible] = useState(true);
  const [activeContainerId, setActiveContainerId] =
    useState<LabContainerId>('conical-flask');
  const [containerContents, setContainerContents] = useState<ContainerContents>(() =>
    buildInitialContainerContents(resolveSimPreset(initialExperiment))
  );
  const [buretteInitialMl, setBuretteInitialMl] = useState(50);
  const [labFlaskVolumeMl, setLabFlaskVolumeMl] = useState<number | null>(null);
  const [containerError, setContainerError] = useState<string | null>(null);
  const [drawerFeedback, setDrawerFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const addDebounceRef = useRef(0);
  const buretteLastRemainingRef = useRef(50);
  const [inventoryQty, setInventoryQty] = useState<Record<string, number>>(
    buildInitialInventory
  );
  const [addedChemicals, setAddedChemicals] = useState<Record<string, number>>({});
  const [activeTools, setActiveTools] = useState<string[]>(() => {
    const rich = getRichExperimentById(initialExperiment);
    const tools = rich
      ? rich.requiredApparatusIds.map((id) => getApparatusById(id)?.benchToolId || id)
      : ['conical-flask', 'burette', 'magnetic-stirrer', 'ph-meter'];
    if (initialApparatusId) {
      const mapped = getApparatusById(initialApparatusId)?.benchToolId || initialApparatusId;
      if (!tools.includes(mapped)) tools.push(mapped);
    }
    return tools;
  });

  const activeRichExp = useMemo(
    () => getRichExperimentById(activeRichId),
    [activeRichId]
  );

  const sendMessageToLab = useCallback((payload: Record<string, unknown>, jsFallback: string) => {
    if (Platform.OS === 'web') {
      iframeRef.current?.contentWindow?.postMessage(payload, '*');
      return;
    }
    webViewRef.current?.injectJavaScript(`${jsFallback} true;`);
  }, []);

  const sendToLab = useCallback(
    (nextExp: VirtualLabExperimentId, nextMode: VirtualLabMode, tools?: string[]) => {
      const config = {
        experimentId: nextExp,
        mode: nextMode,
        ...(tools ? { tools } : {}),
      };
      sendMessageToLab(
        { type: 'CHEMBLAB_INIT', config },
        `try { window.VirtualLabAPI && window.VirtualLabAPI.init(${JSON.stringify(config)}); } catch (e) {}`
      );
    },
    [sendMessageToLab]
  );

  // Sync when route params change
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setActiveRichId(initialExperiment);
    setGuidedVisible(true);
    const nextSim = resolveSimPreset(initialExperiment);
    setExperimentId(nextSim);
    const rich = getRichExperimentById(initialExperiment);
    const tools = rich
      ? rich.requiredApparatusIds.map((id) => getApparatusById(id)?.benchToolId || id)
      : undefined;
    if (tools) {
      if (initialApparatusId) {
        const mapped = getApparatusById(initialApparatusId)?.benchToolId || initialApparatusId;
        if (!tools.includes(mapped)) tools.push(mapped);
      }
      setActiveTools(tools);
    }
    setAddedChemicals({});
    setInventoryQty(buildInitialInventory());
    setContainerContents(buildInitialContainerContents(nextSim));
    setActiveContainerId('conical-flask');
    setBuretteInitialMl(50);
    setLabFlaskVolumeMl(null);
    buretteLastRemainingRef.current = 50;
    setContainerError(null);
    if (!loading) {
      sendToLab(nextSim, mode, tools);
    }
  }, [initialExperiment, initialApparatusId]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSelectPreset = (id: VirtualLabExperimentId) => {
    setActiveRichId(id);
    setGuidedVisible(true);
    setExperimentId(id);
    setProgress(null);
    setAddedChemicals({});
    setInventoryQty(buildInitialInventory());
    setContainerContents(buildInitialContainerContents(id));
    setActiveContainerId('conical-flask');
    setBuretteInitialMl(50);
    setLabFlaskVolumeMl(null);
    buretteLastRemainingRef.current = 50;
    setContainerError(null);
    sendToLab(id, mode);
    if (Platform.OS === 'web') {
      const doc = iframeRef.current?.contentDocument;
      const select = doc?.querySelector('select');
      if (select instanceof HTMLSelectElement) {
        select.value = id;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  };

  const handleToggleMode = () => {
    const next: VirtualLabMode = mode === '3d' ? '2d' : '3d';
    setMode(next);
    sendToLab(experimentId, next);
    if (Platform.OS === 'web') {
      const buttons = iframeRef.current?.contentDocument?.querySelectorAll('button');
      const target = Array.from(buttons ?? []).find((button) =>
        button.textContent?.trim().toLowerCase().includes(
          next === '2d' ? '2d view' : '3d view'
        )
      );
      target?.click();
    }
  };

  const handleReset = () => {
    setProgress(null);
    setAddedChemicals({});
    setInventoryQty(buildInitialInventory());
    setContainerContents(buildInitialContainerContents(experimentId));
    setActiveContainerId('conical-flask');
    setBuretteInitialMl(50);
    setLabFlaskVolumeMl(null);
    buretteLastRemainingRef.current = 50;
    setContainerError(null);
    sendMessageToLab(
      { type: 'CHEMBLAB_RESET' },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.reset(); } catch (e) {}`
    );
  };

  const handleToggleTelemetry = () => {
    sendMessageToLab(
      { type: 'CHEMBLAB_TOGGLE_TELEMETRY' },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.toggleTelemetry(); } catch (e) {}`
    );
  };

  const handleSelectContainer = (containerId: LabContainerId) => {
    setActiveContainerId(containerId);
    setContainerError(null);
    sendMessageToLab(
      { type: 'CHEMBLAB_SET_CONTAINER', containerId },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.setActiveContainer(${JSON.stringify(containerId)}); } catch (e) {}`
    );
  };

  const syncContainerReactionToLab = useCallback(
    (containerId: 'beaker' | 'conical-flask', contents: ContainerContents[LabContainerId]) => {
      const entries: ContainerChemicalEntry[] = Object.entries(contents)
        .filter(([, entry]) => entry.amount > 0)
        .map(([chemicalId, entry]) => {
          const chem = LAB_CHEMICALS.find((c) => c.id === chemicalId);
          return {
            chemicalId,
            amount: entry.amount,
            unit: entry.unit,
            concentrationM: chem?.defaultConcentrationM,
          };
        });
      const reaction = evaluateContainerChemistry(entries);
      const containerVolumeMl = getContainerVolumeMl(contents);
      sendMessageToLab(
        {
          type: 'CHEMBLAB_SYNC_REACTION',
          containerId,
          reaction,
          containerVolumeMl,
        },
        `try { window.VirtualLabAPI && window.VirtualLabAPI.syncReactionState(${JSON.stringify(containerId)}, ${JSON.stringify(reaction)}, ${containerVolumeMl}); } catch (e) {}`
      );
    },
    [sendMessageToLab]
  );

  const handleAddChemical = (
    chem: LabChemical,
    requestedAmount?: number,
    targetContainerId: LabContainerId = activeContainerId
  ): boolean => {
    const now = Date.now();
    if (now - addDebounceRef.current < 120) return false;
    addDebounceRef.current = now;

    const currentStock = inventoryQty[chem.id] ?? chem.initialInventoryQty;
    const dose = requestedAmount ?? Math.min(chem.defaultDoseQty, currentStock);
    if (dose <= 0 || dose > currentStock) {
      const msg = `No ${chem.name} remains in the available stock.`;
      setContainerError(msg);
      setDrawerFeedback({ type: 'error', text: msg });
      return false;
    }

    const container = containerContents[targetContainerId];
    const existing = container[chem.id];
    if (existing && existing.unit !== chem.unit) {
      const msg = `Cannot mix incompatible measurement units for ${chem.name}.`;
      setContainerError(msg);
      setDrawerFeedback({ type: 'error', text: msg });
      return false;
    }
    const addedVolumeMl =
      chem.unit === 'mL' ? dose : chem.unit === 'drops' ? dose * 0.05 : 0;
    const currentVolumeMl = getContainerVolumeMl(container);
    const capacityMl = CONTAINER_CAPACITY_ML[targetContainerId];
    if (currentVolumeMl + addedVolumeMl > capacityMl + 1e-9) {
      const msg = `${targetContainerId === 'conical-flask' ? 'Conical flask' : targetContainerId} capacity exceeded (${capacityMl} mL).`;
      setContainerError(msg);
      setDrawerFeedback({ type: 'error', text: msg });
      return false;
    }

    setInventoryQty((prev) => ({
      ...prev,
      [chem.id]: Math.max(0, (prev[chem.id] ?? chem.initialInventoryQty) - dose),
    }));
    setAddedChemicals((prev) => ({
      ...prev,
      [chem.id]: (prev[chem.id] ?? 0) + dose,
    }));
    const updatedContainer: ContainerContents[LabContainerId] = {
      ...container,
      [chem.id]: {
        amount: (existing?.amount ?? 0) + dose,
        unit: chem.unit,
      },
    };
    const updatedContainerContents: ContainerContents = {
      ...containerContents,
      [targetContainerId]: updatedContainer,
    };
    setContainerContents(updatedContainerContents);
    setActiveContainerId(targetContainerId);
    setContainerError(null);
    const containerLabel =
      targetContainerId === 'conical-flask'
        ? 'Conical Flask'
        : targetContainerId === 'beaker'
          ? 'Beaker'
          : 'Burette';
    setDrawerFeedback({
      type: 'success',
      text: `Added ${dose} ${chem.unit} ${chem.name} to ${containerLabel}`,
    });

    if (targetContainerId === 'beaker' && !activeTools.includes('beaker')) {
      setActiveTools((prev) => (prev.includes('beaker') ? prev : [...prev, 'beaker']));
    }

    const targetId = chem.benchReagentId || chem.id;
    const meta = {
      name: chem.name,
      category: chem.category,
      concentrationM: chem.defaultConcentrationM,
    };
    sendMessageToLab(
      {
        type: 'CHEMBLAB_ADD_CHEMICAL',
        chemicalId: targetId,
        amount: dose,
        unit: chem.unit,
        meta,
        targetContainerId,
        containerVolumeMl: currentVolumeMl + addedVolumeMl,
        capacityMl,
      },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.addChemical(${JSON.stringify(targetId)}, ${dose}, ${JSON.stringify(chem.unit)}, ${JSON.stringify(meta)}, ${JSON.stringify(targetContainerId)}, ${currentVolumeMl + addedVolumeMl}, ${capacityMl}); } catch (e) {}`
    );
    if (targetContainerId === 'conical-flask' || targetContainerId === 'beaker') {
      syncContainerReactionToLab(targetContainerId, updatedContainer);
    }
    return true;
  };

  const handleRemoveChemical = (chem: LabChemical) => {
    const inFlask = addedChemicals[chem.id] ?? 0;
    if (inFlask <= 0) return;

    setInventoryQty((prev) => ({
      ...prev,
      [chem.id]: (prev[chem.id] ?? chem.initialInventoryQty) + inFlask,
    }));
    setAddedChemicals((prev) => {
      const next = { ...prev };
      delete next[chem.id];
      return next;
    });

    const nextContents: ContainerContents = { ...containerContents };
    for (const containerId of Object.keys(nextContents) as LabContainerId[]) {
      const container = { ...nextContents[containerId] };
      delete container[chem.id];
      nextContents[containerId] = container;
    }
    setContainerContents(nextContents);
    setDrawerFeedback({
      type: 'success',
      text: `Removed ${chem.name} from containers`,
    });

    const containerVolumesMl = {
      beaker: getContainerVolumeMl(nextContents.beaker),
      'conical-flask': getContainerVolumeMl(nextContents['conical-flask']),
      burette: getContainerVolumeMl(nextContents.burette),
    };
    setLabFlaskVolumeMl(containerVolumesMl['conical-flask']);

    const targetId = chem.benchReagentId || chem.id;
    sendMessageToLab(
      { type: 'CHEMBLAB_REMOVE_CHEMICAL', chemicalId: targetId, containerVolumesMl },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.removeChemical(${JSON.stringify(targetId)}, ${JSON.stringify(containerVolumesMl)}); } catch (e) {}`
    );
    syncContainerReactionToLab('conical-flask', nextContents['conical-flask']);
    syncContainerReactionToLab('beaker', nextContents.beaker);
  };

  const handleToggleApparatus = (apparatus: LabApparatus) => {
    const toolKey = apparatus.benchToolId || apparatus.id;
    setActiveTools((prev) =>
      prev.includes(toolKey) ? prev.filter((t) => t !== toolKey) : [...prev, toolKey]
    );
    sendMessageToLab(
      { type: 'CHEMBLAB_TOGGLE_TOOL', toolId: toolKey },
      `try { window.VirtualLabAPI && window.VirtualLabAPI.toggleTool(${JSON.stringify(toolKey)}); } catch (e) {}`
    );
  };

  const handleGuidedStepAction = (step: GuidedExperimentStep): boolean => {
    if (step.actionType === 'add-chemical') {
      const chemical = LAB_CHEMICALS.find((item) => item.id === step.targetChemical);
      if (!chemical) {
        setContainerError(`Guided step references unknown chemical: ${step.targetChemical ?? '—'}.`);
        return false;
      }
      const targetContainerId: LabContainerId =
        step.targetApparatus === 'beaker' ||
        step.targetApparatus === 'conical-flask' ||
        step.targetApparatus === 'burette'
          ? step.targetApparatus
          : activeContainerId;
      return handleAddChemical(chemical, step.requiredQuantityMl, targetContainerId);
    }

    if (step.actionType === 'select-apparatus') {
      const apparatus = getApparatusById(step.targetApparatus);
      if (!apparatus) {
        setContainerError(`Guided step references unknown apparatus: ${step.targetApparatus}.`);
        return false;
      }
      const toolKey = apparatus.benchToolId || apparatus.id;
      if (!activeTools.includes(toolKey)) {
        setActiveTools((previous) => [...previous, toolKey]);
        sendMessageToLab(
          { type: 'CHEMBLAB_ADD_TOOL', toolId: toolKey },
          `try { window.VirtualLabAPI && window.VirtualLabAPI.addTool(${JSON.stringify(toolKey)}); } catch (e) {}`
        );
      }
      if (
        step.targetApparatus === 'beaker' ||
        step.targetApparatus === 'conical-flask' ||
        step.targetApparatus === 'burette'
      ) {
        handleSelectContainer(step.targetApparatus);
      }
      return true;
    }

    if (step.actionType === 'measure-volume') {
      const amountMl = step.requiredQuantityMl ?? 1;
      const remainingMl = getContainerVolumeMl(containerContents.burette);
      const flaskMl = labFlaskVolumeMl ?? getContainerVolumeMl(containerContents['conical-flask']);
      if (amountMl <= 0 || amountMl > remainingMl || flaskMl + amountMl > CONTAINER_CAPACITY_ML['conical-flask']) {
        setContainerError('Dispensing this quantity would exceed available burette or flask volume.');
        return false;
      }
      sendMessageToLab(
        { type: 'CHEMBLAB_GUIDED_DISPENSE', amountMl },
        `try { window.VirtualLabAPI && window.VirtualLabAPI.guidedDispense(${amountMl}); } catch (e) {}`
      );
      setContainerError(null);
      return true;
    }

    return true;
  };

  const handleLoadReaction = (reaction: LabReactionEntry) => {
    const simPreset: VirtualLabExperimentId =
      reaction.simulationType === 'titration'
        ? 'titration'
        : reaction.simulationType === 'exothermic'
          ? 'exothermic'
          : reaction.simulationType === 'precipitation'
            ? 'precipitation'
            : 'sandbox';
    const tools = reaction.requiredApparatusIds.map(
      (id) => getApparatusById(id)?.benchToolId || id
    );
    setExperimentId(simPreset);
    setActiveTools(tools);
    setAddedChemicals({});
    setInventoryQty(buildInitialInventory());
    setContainerContents(buildInitialContainerContents(simPreset));
    setActiveContainerId('conical-flask');
    setBuretteInitialMl(50);
    setLabFlaskVolumeMl(null);
    buretteLastRemainingRef.current = 50;
    setContainerError(null);
    setDrawerOpen(false);
    sendToLab(simPreset, mode, tools);
  };

  const syncLabContentsFromHtml = useCallback(
    (data: Record<string, unknown>) => {
      if (
        typeof data.buretteRemainingMl !== 'number' ||
        typeof data.flaskVolumeMl !== 'number'
      ) {
        return;
      }
      const remainingMl = Math.max(0, Math.min(50, data.buretteRemainingMl));
      const previousRemainingMl = buretteLastRemainingRef.current;
      const deliveredMl = Math.max(0, previousRemainingMl - remainingMl);
      buretteLastRemainingRef.current = remainingMl;
      setLabFlaskVolumeMl(Math.max(0, Math.min(250, data.flaskVolumeMl)));
      const buretteChemicalId = experimentId === 'precipitation' ? 'ki' : 'naoh';
      setContainerContents((prev) => {
        const burette = {
          ...prev.burette,
          [buretteChemicalId]: { amount: remainingMl, unit: 'mL' as const },
        };
        const flask = { ...prev['conical-flask'] };
        if (deliveredMl > 0) {
          const current = flask[buretteChemicalId];
          flask[buretteChemicalId] = {
            amount: (current?.amount ?? 0) + deliveredMl,
            unit: 'mL',
          };
        }
        return { ...prev, burette, 'conical-flask': flask };
      });
    },
    [experimentId]
  );

  const handleCanvasReagentAdded = useCallback(
    (chemicalId: string, targetContainerId?: LabContainerId) => {
      const chem = LAB_CHEMICALS.find(
        (c) => c.id === chemicalId || c.benchReagentId === chemicalId
      );
      if (!chem) return;
      const containerId: LabContainerId =
        targetContainerId === 'beaker' || targetContainerId === 'conical-flask'
          ? targetContainerId
          : activeContainerId;
      const dose = chem.defaultDoseQty;
      setInventoryQty((prev) => ({
        ...prev,
        [chem.id]: Math.max(0, (prev[chem.id] ?? chem.initialInventoryQty) - dose),
      }));
      setAddedChemicals((prev) => ({
        ...prev,
        [chem.id]: (prev[chem.id] ?? 0) + dose,
      }));
      setContainerContents((prev) => {
        const container = prev[containerId];
        const existing = container[chem.id];
        const updatedContainer = {
          ...container,
          [chem.id]: {
            amount: (existing?.amount ?? 0) + dose,
            unit: chem.unit,
          },
        };
        if (containerId === 'conical-flask' || containerId === 'beaker') {
          syncContainerReactionToLab(containerId, updatedContainer);
        }
        return { ...prev, [containerId]: updatedContainer };
      });
    },
    [activeContainerId, syncContainerReactionToLab]
  );

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === 'CHEMBLAB_PROGRESS' && typeof data.percent === 'number') {
        setProgress(Math.round(data.percent));
      } else if (data?.type === 'CHEMBLAB_LAB_STATE') {
        syncLabContentsFromHtml(data);
      } else if (data?.type === 'CHEMBLAB_REAGENT_ADDED' && typeof data.chemicalId === 'string') {
        handleCanvasReagentAdded(data.chemicalId, data.targetContainerId);
      }
    } catch {
      // Ignore non-JSON messages from embedded page
    }
  };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleIframeMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === 'CHEMBLAB_LAB_STATE') {
        syncLabContentsFromHtml(event.data);
      } else if (
        event.data?.type === 'CHEMBLAB_REAGENT_ADDED' &&
        typeof event.data.chemicalId === 'string'
      ) {
        handleCanvasReagentAdded(event.data.chemicalId, event.data.targetContainerId);
      }
    };
    window.addEventListener('message', handleIframeMessage);
    return () => window.removeEventListener('message', handleIframeMessage);
  }, [handleCanvasReagentAdded, syncLabContentsFromHtml]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    if (!loading) {
      sendToLab(experimentId, mode, activeTools);
    }
  }, [experimentId, loading, mode, reloadKey]);

  useEffect(() => {
    if (!loading) return;
    const timeout = setTimeout(() => setLoading(false), 4000);
    return () => clearTimeout(timeout);
  }, [loading, reloadKey]);

  const injectedBridge = `
    (function() {
      window.onProgressUpdate = function(percent) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CHEMBLAB_PROGRESS', percent: percent }));
        }
      };
      window.onExperimentComplete = function(report) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CHEMBLAB_COMPLETE', report: report }));
        }
      };
      window.onLabStateUpdate = function(state) {
        const message = Object.assign({ type: 'CHEMBLAB_LAB_STATE' }, state);
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify(message));
        } else {
          window.parent.postMessage(message, '*');
        }
      };
    })();
    true;
  `;

  const addedChemCount = Object.keys(addedChemicals).length;
  const activeContainerContents = containerContents[activeContainerId];
  const activeContainerVolumeMl =
    activeContainerId === 'conical-flask' && labFlaskVolumeMl !== null
      ? labFlaskVolumeMl
      : getContainerVolumeMl(activeContainerContents);
  const activeContainerName =
    activeContainerId === 'conical-flask'
      ? 'Conical Flask'
      : activeContainerId === 'beaker'
        ? 'Beaker'
        : 'Burette';
  const activeContainerChemicals = Object.entries(activeContainerContents)
    .filter(([, entry]) => entry.amount > 0)
    .map(([chemicalId, entry]) => {
      const chemical = LAB_CHEMICALS.find((item) => item.id === chemicalId);
      return `${chemical?.name ?? chemicalId} ${entry.amount.toFixed(1)} ${entry.unit}`;
    });
  const buretteRemainingMl = getContainerVolumeMl(containerContents.burette);
  const buretteDispensedMl = Math.max(0, buretteInitialMl - buretteRemainingMl);

  return (
    <View style={[styles.root, { backgroundColor: '#0B1220' }]}>
      {/* Active Experiment Context Banner (when opened from Catalog) */}
      {(showBackToCatalog || activeRichExp) && (
        <View style={styles.contextBar}>
          {(activeRichExp || !showBackToCatalog) && (
            <View style={{ flex: 1 }}>
              <Text style={styles.contextTitle} numberOfLines={1}>
                {activeRichExp ? activeRichExp.title : 'Unified Virtual Lab'}
              </Text>
              {activeRichExp && (
                <Text style={styles.contextSub} numberOfLines={1}>
                  {activeRichExp.domain} · {activeRichExp.difficulty} ·{' '}
                  {activeRichExp.requiredApparatusIds.length} Apparatus
                </Text>
              )}
            </View>
          )}
          {showBackToCatalog && onBackToCatalog && (
            <View style={styles.contextActions}>
              <Pressable
                onPress={onBackToCatalog}
                style={styles.backCatalogBtn}
                accessibilityLabel="Back to Catalog">
                <Ionicons name="arrow-back" size={16} color="#22D3EE" />
                <Text style={styles.backCatalogText}>Catalog</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setDrawerTab('apparatus');
                  setDrawerOpen(true);
                }}
                style={styles.settingsBtn}
                accessibilityLabel="Open laboratory settings">
                <Ionicons name="settings-outline" size={16} color="#22D3EE" />
              </Pressable>
            </View>
          )}
        </View>
      )}

      {/* Unified Control & Inventory Strip */}
      <View
        style={[
          styles.controlBar,
          {
            backgroundColor: '#111827',
            borderBottomColor: 'rgba(148, 163, 184, 0.18)',
          },
        ]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.presetsScroll}>
          {PRESETS.map((p) => {
            const active = experimentId === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => handleSelectPreset(p.id)}
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active
                      ? 'rgba(6, 182, 212, 0.18)'
                      : 'rgba(30, 41, 59, 0.9)',
                    borderColor: active ? '#06B6D4' : 'rgba(148, 163, 184, 0.2)',
                  },
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    { color: active ? '#22D3EE' : '#CBD5E1' },
                  ]}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => {
              setDrawerTab('chemicals');
              setDrawerOpen(true);
            }}
            style={styles.drawerBtn}
            accessibilityLabel="Open Chemical Inventory">
            <Ionicons name="flask-outline" size={14} color="#22D3EE" />
            <Text style={styles.drawerBtnText}>
              Chemicals{addedChemCount > 0 ? ` (${addedChemCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setDrawerTab('apparatus');
              setDrawerOpen(true);
            }}
            style={styles.drawerBtn}
            accessibilityLabel="Open Apparatus Inventory">
            <Ionicons name="construct-outline" size={14} color="#A78BFA" />
            <Text style={[styles.drawerBtnText, { color: '#C4B5FD' }]}>Apparatus</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setDrawerTab('reactions');
              setDrawerOpen(true);
            }}
            style={styles.drawerBtn}
            accessibilityLabel="Open Reaction Library">
            <Ionicons name="git-compare-outline" size={14} color="#34D399" />
            <Text style={[styles.drawerBtnText, { color: '#6EE7B7' }]}>Reactions</Text>
          </Pressable>

          <Pressable
            onPress={handleToggleTelemetry}
            style={styles.drawerBtn}
            accessibilityLabel="Toggle analysis table and titration curve">
            <Ionicons name="analytics-outline" size={14} color="#22D3EE" />
            <Text style={styles.drawerBtnText}>Data</Text>
          </Pressable>

          {progress !== null ? (
            <View style={styles.progressBadge}>
              <Text style={styles.progressText}>{progress}%</Text>
            </View>
          ) : null}

          <Pressable
            onPress={handleToggleMode}
            style={[styles.iconBtn, { borderColor: 'rgba(6, 182, 212, 0.4)' }]}
            accessibilityLabel="Toggle 2D or 3D mode">
            <Text style={styles.modeText}>{mode.toUpperCase()}</Text>
          </Pressable>

          <Pressable
            onPress={handleReset}
            style={[styles.iconBtn, { borderColor: 'rgba(148, 163, 184, 0.3)' }]}
            accessibilityLabel="Reset laboratory">
            <Ionicons name="refresh-outline" size={16} color="#22D3EE" />
          </Pressable>
          <Pressable
            onPress={() => setGuidedVisible(true)}
            style={[styles.iconBtn, { borderColor: 'rgba(6, 182, 212, 0.4)' }]}
            accessibilityLabel="Open guided LabPad">
            <Ionicons name="book-outline" size={15} color="#22D3EE" />
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.containerSelector}>
          <Text style={styles.containerSelectorLabel}>Target:</Text>
          {(
            [
              ['beaker', 'Beaker'],
              ['conical-flask', 'Conical Flask'],
              ['burette', 'Burette'],
            ] as const
          ).map(([id, label]) => {
            const active = activeContainerId === id;
            return (
              <Pressable
                key={id}
                onPress={() => handleSelectContainer(id)}
                style={[
                  styles.containerChip,
                  active && styles.containerChipActive,
                ]}
                accessibilityLabel={`Select ${label} as active container`}>
                <Text style={[styles.containerChipText, active && styles.containerChipTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.containerReadout}>
        <Text style={styles.containerReadoutTitle}>
          {activeContainerName} · {activeContainerVolumeMl.toFixed(1)} /{' '}
          {CONTAINER_CAPACITY_ML[activeContainerId]} mL
        </Text>
        <Text style={styles.containerReadoutText} numberOfLines={1}>
          Chemicals: {activeContainerChemicals.length ? activeContainerChemicals.join(', ') : 'None'}
        </Text>
        {activeContainerId === 'burette' && (
          <Text style={styles.containerReadoutText}>
            Initial {buretteInitialMl.toFixed(1)} mL · Dispensed {buretteDispensedMl.toFixed(1)} mL ·
            Remaining {buretteRemainingMl.toFixed(1)} mL
          </Text>
        )}
        {containerError ? <Text style={styles.containerError}>{containerError}</Text> : null}
      </View>

      {/* Lab Viewport */}
      <View style={styles.canvasWrap}>
        {loadError ? (
          <View style={styles.centerOverlay}>
            <Ionicons name="warning-outline" size={34} color={theme.colors.accentAmber} />
            <Text style={styles.errorTitle}>Failed to load Virtual Lab</Text>
            <Text style={styles.errorSub}>{loadError}</Text>
            <Pressable
              onPress={() => {
                setLoadError(null);
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
              style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : Platform.OS === 'web' ? (
          <iframe
            ref={(el) => {
              iframeRef.current = el;
            }}
            key={__DEV__ ? `${reloadKey}-${VIRTUAL_LAB_HTML.length}` : reloadKey}
            srcDoc={VIRTUAL_LAB_HTML}
            title="ChemLab Virtual Laboratory"
            onLoad={() => setLoading(false)}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#0B1220',
            }}
          />
        ) : (
          <TypedWebView
            key={__DEV__ ? `${reloadKey}-${VIRTUAL_LAB_HTML.length}` : reloadKey}
            ref={webViewRef}
            source={{ html: VIRTUAL_LAB_HTML }}
            cacheEnabled={!__DEV__}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            injectedJavaScript={injectedBridge}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => {
              setLoading(false);
              sendToLab(experimentId, mode, activeTools);
            }}
            onError={(syntheticEvent) => {
              const { description } = syntheticEvent.nativeEvent;
              setLoading(false);
              setLoadError(description || 'WebView error occurred.');
            }}
            onMessage={handleWebViewMessage}
            style={styles.webview}
          />
        )}

        {Platform.OS !== 'web' && loading && !loadError ? (
          <View style={styles.loadingOverlay} pointerEvents="none">
            <ActivityIndicator size="large" color="#06B6D4" />
            <Text style={styles.loadingText}>Initializing 2D/3D Virtual Lab...</Text>
          </View>
        ) : null}
      </View>

      {guidedVisible ? (
        <GuidedLabPad
          key={
            activeRichExp?.id ??
            (experimentId === 'titration' ? 'acid-base-titration' : experimentId)
          }
          experimentId={
            activeRichExp?.id ??
            (experimentId === 'titration' ? 'acid-base-titration' : experimentId)
          }
          onExit={() => setGuidedVisible(false)}
          onStepAction={handleGuidedStepAction}
        />
      ) : null}

      <LabInventoryDrawer
        visible={drawerOpen}
        initialTab={drawerTab}
        activeExperimentId={activeRichId}
        inventoryQty={inventoryQty}
        addedChemicals={addedChemicals}
        activeTools={activeTools}
        feedback={drawerFeedback}
        onClose={() => {
          setDrawerOpen(false);
          setDrawerFeedback(null);
        }}
        onAddChemical={handleAddChemical}
        onRemoveChemical={handleRemoveChemical}
        onToggleApparatus={handleToggleApparatus}
        onLoadReaction={handleLoadReaction}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#0B1220',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.16)',
  },
  backCatalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
  },
  backCatalogText: {
    color: '#22D3EE',
    fontSize: 12,
    fontWeight: '700',
  },
  settingsBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.35)',
    backgroundColor: 'rgba(6, 182, 212, 0.14)',
  },
  contextTitle: {
    color: '#F8FAFC',
    fontSize: 13.5,
    fontWeight: '700',
  },
  contextSub: {
    color: '#94A3B8',
    fontSize: 11,
  },
  contextActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  controlBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    gap: 8,
    flexWrap: 'wrap',
  },
  presetsScroll: {
    gap: 6,
    paddingRight: 6,
    alignItems: 'center',
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  containerSelector: {
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 2,
  },
  containerSelectorLabel: {
    color: '#94A3B8',
    fontSize: 10.5,
    fontWeight: '700',
  },
  containerChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.26)',
    backgroundColor: '#1E293B',
  },
  containerChipActive: {
    borderColor: '#06B6D4',
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
  },
  containerChipText: { color: '#CBD5E1', fontSize: 10.5, fontWeight: '700' },
  containerChipTextActive: { color: '#67E8F9' },
  containerReadout: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.14)',
    gap: 2,
  },
  containerReadoutTitle: { color: '#A5F3FC', fontSize: 11, fontWeight: '800' },
  containerReadoutText: { color: '#CBD5E1', fontSize: 10.5 },
  containerError: { color: '#FCA5A5', fontSize: 10.5, fontWeight: '700' },
  drawerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
    paddingHorizontal: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.24)',
    backgroundColor: '#1E293B',
  },
  drawerBtnText: {
    color: '#22D3EE',
    fontSize: 11,
    fontWeight: '700',
  },
  progressBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
  },
  progressText: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '700',
  },
  iconBtn: {
    height: 30,
    minWidth: 32,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
  },
  modeText: {
    color: '#22D3EE',
    fontSize: 11,
    fontWeight: '800',
  },
  canvasWrap: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0B1220',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 18, 32, 0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '600',
  },
  centerOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  errorTitle: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 6,
  },
  errorSub: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#06B6D4',
  },
  retryText: {
    color: '#04121F',
    fontWeight: '700',
    fontSize: 13,
  },
});
