import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  CHEMICAL_CATEGORIES,
  LAB_CHEMICALS,
  searchChemicals,
} from '@/data/virtualLab/chemicalInventoryData';
import { LAB_APPARATUS, searchApparatus } from '@/data/virtualLab/apparatusData';
import {
  searchReactionLibrary,
  VERIFIED_REACTIONS,
} from '@/data/virtualLab/reactionLibraryData';
import { getRichExperimentById } from '@/data/virtualLab/richExperimentsData';
import type {
  ChemicalCategory,
  LabApparatus,
  LabChemical,
  LabReactionEntry,
} from '@/types/virtualLab';

export type DrawerTab = 'chemicals' | 'apparatus' | 'reactions';

interface LabInventoryDrawerProps {
  visible: boolean;
  initialTab: DrawerTab;
  activeExperimentId: string;
  inventoryQty: Record<string, number>;
  addedChemicals: Record<string, number>;
  activeTools: string[];
  feedback?: { type: 'success' | 'error'; text: string } | null;
  onClose: () => void;
  onAddChemical: (chem: LabChemical) => void;
  onRemoveChemical: (chem: LabChemical) => void;
  onToggleApparatus: (apparatus: LabApparatus) => void;
  onLoadReaction: (reaction: LabReactionEntry) => void;
}

const APPARATUS_CATEGORIES = [
  'All',
  'glassware',
  'measurement',
  'heating',
  'support',
  'storage',
  'safety',
];

export function LabInventoryDrawer({
  visible,
  initialTab,
  activeExperimentId,
  inventoryQty,
  addedChemicals,
  activeTools,
  feedback,
  onClose,
  onAddChemical,
  onRemoveChemical,
  onToggleApparatus,
  onLoadReaction,
}: LabInventoryDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>(initialTab);
  const [query, setQuery] = useState('');
  const [chemCategory, setChemCategory] = useState<ChemicalCategory | 'All'>('All');
  const [appCategory, setAppCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedChemicalId, setSelectedChemicalId] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  React.useEffect(() => {
    if (visible) {
      setTab(initialTab);
    }
  }, [initialTab, visible]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const activeRichExp = useMemo(
    () => getRichExperimentById(activeExperimentId),
    [activeExperimentId]
  );
  const selectedChemical = useMemo(
    () => LAB_CHEMICALS.find((chemical) => chemical.id === selectedChemicalId),
    [selectedChemicalId]
  );

  const filteredChemicals = useMemo(
    () => searchChemicals(query, chemCategory),
    [query, chemCategory]
  );

  const filteredApparatus = useMemo(
    () => searchApparatus(query, appCategory),
    [query, appCategory]
  );

  const filteredReactions = useMemo(
    () => searchReactionLibrary(query),
    [query]
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Lab Inventory &amp; Reaction Library</Text>
              <Text style={styles.subtitle}>
                {LAB_CHEMICALS.length} Chemicals · {LAB_APPARATUS.length} Apparatus ·{' '}
                {VERIFIED_REACTIONS.length} Verified Reactions
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close inventory drawer">
              <Ionicons name="close" size={20} color="#E2E8F0" />
            </Pressable>
          </View>

          {/* Tabs */}
          <View style={styles.tabRow}>
            {(
              [
                { id: 'chemicals', label: 'Chemicals', icon: 'flask-outline' },
                { id: 'apparatus', label: 'Apparatus', icon: 'construct-outline' },
                { id: 'reactions', label: 'Reactions', icon: 'git-compare-outline' },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    setTab(t.id);
                    setQuery('');
                    setExpandedId(null);
                  }}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}>
                  <Ionicons
                    name={t.icon}
                    size={15}
                    color={active ? '#04121F' : '#94A3B8'}
                  />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Search */}
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={16} color="#94A3B8" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={
                tab === 'chemicals'
                  ? 'Search chemical name or formula (e.g. HCl, NaOH)...'
                  : tab === 'apparatus'
                    ? 'Search apparatus (e.g. Burette, Pipette, Condenser)...'
                    : 'Search verified reactions, equations, domains...'
              }
              placeholderTextColor="#64748B"
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={16} color="#64748B" />
              </Pressable>
            )}
          </View>

          {/* Category Filter Chips */}
          {tab === 'chemicals' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={styles.chipRow}>
              {(['All', ...CHEMICAL_CATEGORIES] as const).map((cat) => {
                const active = chemCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setChemCategory(cat)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {tab === 'apparatus' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipScroll}
              contentContainerStyle={styles.chipRow}>
              {APPARATUS_CATEGORIES.map((cat) => {
                const active = appCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setAppCategory(cat)}
                    style={[styles.chip, active && styles.chipActive]}>
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {feedback ? (
            <View
              style={[
                styles.feedbackBanner,
                feedback.type === 'error' ? styles.feedbackError : styles.feedbackSuccess,
              ]}>
              <Ionicons
                name={feedback.type === 'error' ? 'alert-circle' : 'checkmark-circle'}
                size={16}
                color={feedback.type === 'error' ? '#FCA5A5' : '#6EE7B7'}
              />
              <Text
                style={[
                  styles.feedbackText,
                  { color: feedback.type === 'error' ? '#FECACA' : '#D1FAE5' },
                ]}>
                {feedback.text}
              </Text>
            </View>
          ) : null}

          {tab === 'chemicals' && selectedChemical && (
            <View style={styles.selectedChemicalBar}>
              <Text style={styles.selectedChemicalText} numberOfLines={1}>
                Selected: {selectedChemical.name} ·{' '}
                {selectedChemical.defaultDoseQty} {selectedChemical.unit}
              </Text>
              <Pressable
                onPress={() => onAddChemical(selectedChemical)}
                disabled={(inventoryQty[selectedChemical.id] ?? 0) <= 0}
                style={[
                  styles.selectedAddBtn,
                  (inventoryQty[selectedChemical.id] ?? 0) <= 0 && styles.disabledBtn,
                ]}>
                <Ionicons name="add-circle-outline" size={15} color="#04121F" />
                <Text style={styles.selectedAddText}>Add Chemical</Text>
              </Pressable>
            </View>
          )}

          {/* Content List */}
          <ScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
            {tab === 'chemicals' &&
              filteredChemicals.map((chem) => {
                const remaining = inventoryQty[chem.id] ?? chem.initialInventoryQty;
                const inFlask = addedChemicals[chem.id] ?? 0;
                const isRequired = chem.associatedExperimentIds.includes(activeExperimentId);
                const isExpanded = expandedId === chem.id;

                return (
                  <View key={chem.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <View style={[styles.swatch, { backgroundColor: chem.colorHex }]} />
                      <View style={{ flex: 1 }}>
                        <View style={styles.nameRow}>
                          <Text style={styles.cardTitle}>
                            {chem.name} ({chem.formula})
                          </Text>
                          {isRequired && (
                            <View style={styles.reqBadge}>
                              <Text style={styles.reqText}>Required</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.cardMeta}>
                          {chem.category} · {chem.state} · {chem.molarMassGPerMol} g/mol
                          {chem.defaultConcentrationM ? ` · ${chem.defaultConcentrationM} M` : ''}
                        </Text>
                        <Text style={styles.stockText}>
                          Stock: {remaining.toFixed(1)} {chem.unit}
                          {inFlask > 0 ? `  |  In Flask: ${inFlask.toFixed(1)} ${chem.unit}` : ''}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.cardActions}>
                      <Pressable
                        onPress={() => setSelectedChemicalId(chem.id)}
                        style={[
                          styles.infoBtn,
                          selectedChemicalId === chem.id && styles.selectedChemicalBtn,
                        ]}
                        accessibilityLabel={`Select ${chem.name}`}>
                        <Text
                          style={[
                            styles.infoBtnText,
                            selectedChemicalId === chem.id && styles.selectedChemicalBtnText,
                          ]}>
                          {selectedChemicalId === chem.id ? 'Selected' : 'Select'}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => onAddChemical(chem)}
                        style={styles.addBtn}
                        accessibilityLabel={`Add ${chem.name}`}>
                        <Ionicons name="add-circle-outline" size={15} color="#04121F" />
                        <Text style={styles.addBtnText}>
                          Add {chem.defaultDoseQty} {chem.unit}
                        </Text>
                      </Pressable>

                      {inFlask > 0 && (
                        <Pressable
                          onPress={() => onRemoveChemical(chem)}
                          style={styles.removeBtn}
                          accessibilityLabel={`Remove ${chem.name}`}>
                          <Ionicons name="trash-outline" size={14} color="#FCA5A5" />
                          <Text style={styles.removeBtnText}>Remove</Text>
                        </Pressable>
                      )}

                      <Pressable
                        onPress={() => setExpandedId(isExpanded ? null : chem.id)}
                        style={styles.infoBtn}>
                        <Text style={styles.infoBtnText}>
                          {isExpanded ? 'Hide Details' : 'Details'}
                        </Text>
                      </Pressable>
                    </View>

                    {isExpanded && (
                      <View style={styles.detailsBox}>
                        <Text style={styles.detailLine}>
                          <Text style={styles.detailLabel}>Compatibility: </Text>
                          {chem.compatibilityNote}
                        </Text>
                        <Text style={styles.detailLine}>
                          <Text style={styles.detailLabel}>Safety ({chem.hazardLevel}): </Text>
                          {chem.safetyInfo}
                        </Text>
                        {chem.associatedExperimentIds.length > 0 && (
                          <Text style={styles.detailLine}>
                            <Text style={styles.detailLabel}>Used in: </Text>
                            {chem.associatedExperimentIds.join(', ')}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}

            {tab === 'apparatus' &&
              filteredApparatus.map((app) => {
                const toolKey = app.benchToolId || app.id;
                const onBench = activeTools.includes(toolKey);
                const isRequired = activeRichExp?.requiredApparatusIds.includes(app.id);
                return (
                  <View key={app.id} style={styles.card}>
                    <View style={styles.cardTop}>
                      <View style={[styles.swatch, { backgroundColor: app.accentColor }]} />
                      <View style={{ flex: 1 }}>
                        <View style={styles.nameRow}>
                          <Text style={styles.cardTitle}>{app.name}</Text>
                          {isRequired && (
                            <View style={styles.reqBadge}>
                              <Text style={styles.reqText}>Required</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.cardMeta}>
                          {app.category} · {app.supported2D ? '2D' : ''}{' '}
                          {app.supported3D ? '· 3D' : ''}
                        </Text>
                        <Text style={styles.cardDesc} numberOfLines={2}>
                          {app.scientificPurpose}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.cardActions}>
                      <Pressable
                        onPress={() => onToggleApparatus(app)}
                        style={[styles.addBtn, onBench && styles.activeBenchBtn]}>
                        <Ionicons
                          name={onBench ? 'checkmark-circle' : 'add-circle-outline'}
                          size={15}
                          color={onBench ? '#ECFDF5' : '#04121F'}
                        />
                        <Text style={[styles.addBtnText, onBench && { color: '#ECFDF5' }]}>
                          {onBench ? 'On Bench (Tap to Remove)' : 'Place on Bench'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}

            {tab === 'reactions' &&
              filteredReactions.map((rxn) => {
                const isVirtualOnly =
                  rxn.safetyClassification === 'Virtual-Only (Hazardous)';
                return (
                  <View key={rxn.id} style={styles.card}>
                    <View style={styles.nameRow}>
                      <Text style={[styles.cardTitle, { flex: 1 }]}>{rxn.name}</Text>
                      <View
                        style={[
                          styles.reqBadge,
                          isVirtualOnly && { backgroundColor: 'rgba(245, 158, 11, 0.2)' },
                        ]}>
                        <Text
                          style={[
                            styles.reqText,
                            isVirtualOnly && { color: '#FBBF24' },
                          ]}>
                          {rxn.safetyClassification}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.eqText}>{rxn.balancedEquation}</Text>
                    <Text style={styles.cardMeta}>
                      {rxn.domain} · {rxn.classification} · {rxn.difficulty}
                    </Text>
                    <Text style={styles.cardDesc}>{rxn.theory}</Text>
                    {isVirtualOnly && (
                      <Text style={styles.warnLine}>⚠ {rxn.safetyWarning}</Text>
                    )}
                    <View style={styles.cardActions}>
                      <Pressable
                        onPress={() => onLoadReaction(rxn)}
                        style={styles.addBtn}>
                        <Ionicons name="play-circle-outline" size={15} color="#04121F" />
                        <Text style={styles.addBtnText}>Load in Workspace</Text>
                      </Pressable>
                      <Text style={styles.sourceText}>Source: {rxn.source}</Text>
                    </View>
                  </View>
                );
              })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '86%',
    backgroundColor: '#111827',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.22)',
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 11.5,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
  },
  tabBtnActive: {
    backgroundColor: '#06B6D4',
    borderColor: '#06B6D4',
  },
  tabText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#04121F',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#0B1220',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 13,
  },
  chipScroll: {
    maxHeight: 36,
    marginBottom: 8,
  },
  chipRow: {
    paddingHorizontal: 16,
    gap: 6,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.18)',
  },
  chipActive: {
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    borderColor: '#06B6D4',
  },
  chipText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#22D3EE',
  },
  listScroll: {
    flex: 1,
  },
  selectedChemicalBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(6, 182, 212, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(6, 182, 212, 0.3)',
  },
  selectedChemicalText: {
    flex: 1,
    color: '#A5F3FC',
    fontSize: 11,
    fontWeight: '600',
  },
  selectedAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#22D3EE',
  },
  selectedAddText: { color: '#04121F', fontSize: 11, fontWeight: '800' },
  disabledBtn: { opacity: 0.4 },
  selectedChemicalBtn: {
    backgroundColor: 'rgba(6, 182, 212, 0.18)',
    borderColor: '#06B6D4',
  },
  selectedChemicalBtnText: { color: '#67E8F9' },
  listContent: {
    padding: 16,
    gap: 10,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginTop: 3,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  cardTitle: {
    color: '#F8FAFC',
    fontSize: 13.5,
    fontWeight: '700',
  },
  cardMeta: {
    color: '#94A3B8',
    fontSize: 11.5,
    marginTop: 2,
  },
  stockText: {
    color: '#22D3EE',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 3,
  },
  cardDesc: {
    color: '#CBD5E1',
    fontSize: 12,
    lineHeight: 17,
  },
  reqBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
  },
  reqText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#06B6D4',
  },
  activeBenchBtn: {
    backgroundColor: '#10B981',
  },
  addBtnText: {
    color: '#04121F',
    fontSize: 11.5,
    fontWeight: '800',
  },
  removeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(244, 63, 94, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.35)',
  },
  removeBtnText: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontWeight: '700',
  },
  infoBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
  },
  infoBtnText: {
    color: '#CBD5E1',
    fontSize: 11.5,
    fontWeight: '600',
  },
  detailsBox: {
    backgroundColor: '#0B1220',
    borderRadius: 8,
    padding: 9,
    gap: 4,
  },
  detailLine: {
    color: '#CBD5E1',
    fontSize: 11.5,
    lineHeight: 16,
  },
  detailLabel: {
    color: '#22D3EE',
    fontWeight: '700',
  },
  eqText: {
    color: '#22D3EE',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  warnLine: {
    color: '#FBBF24',
    fontSize: 11.5,
    fontWeight: '600',
  },
  sourceText: {
    color: '#64748B',
    fontSize: 10.5,
    marginLeft: 'auto',
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  feedbackError: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
    borderColor: 'rgba(239, 68, 68, 0.45)',
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
});
