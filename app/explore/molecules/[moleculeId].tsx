import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { MoleculeRecord } from '@/data/moleculesData';
import { getUnifiedMoleculeById } from '@/data/moleculeLibrary';
import { provenanceLabel, SourcedValue } from '@/services/chemistryDataService';
import {
  getOfflineCompoundByCidOrId,
  resolveCompoundStructure,
} from '@/services/offlineCompoundDb';
import { parseSdfToStructure } from '@/services/sdfParser';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { Molecule2DViewer } from '@/components/explore/Molecule2DViewer';
import { Molecule3DViewer } from '@/components/explore/Molecule3DViewer';

export default function MoleculeDetailScreen() {
  const { moleculeId, cid, offlineId, name, initialView } = useLocalSearchParams<{
    moleculeId: string;
    cid?: string;
    offlineId?: string;
    name?: string;
    initialView?: string;
  }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [viewerMode, setViewerMode] = useState<'2d' | '3d'>(
    initialView === '3d' ? '3d' : '2d'
  );

  const unifiedMol = moleculeId ? getUnifiedMoleculeById(moleculeId) : undefined;
  const staticMolecule = unifiedMol?.localRecord;
  const isOfflineRoute = Boolean(!staticMolecule && moleculeId?.startsWith('offline-'));
  const needsAsyncResolution = Boolean(!staticMolecule && (unifiedMol || isOfflineRoute));

  const [resolvedMol, setResolvedMol] = useState<MoleculeRecord | null>(null);
  const [loadingStructure, setLoadingStructure] = useState(needsAsyncResolution);
  const [resolutionError, setResolutionError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const buildUnavailableRecord = useCallback(
    (
      id: string,
      molName: string,
      formula: string,
      category: string,
      description: string
    ): MoleculeRecord => ({
      id,
      commonName: molName,
      iupacName: molName,
      formula,
      molecularWeight: { value: null, provenance: 'unavailable' },
      smiles: 'Unavailable',
      pubchemCid: 0,
      geometry: 'Structure Pending Resolution',
      bondSummary: 'Connect to the internet or PubChem to resolve 2D/3D coordinates.',
      description,
      conformerNote:
        'Validated 2D/3D coordinates were not found in the local offline bundle for this compound.',
      properties: {
        hBondDonors: { value: null, provenance: 'unavailable' },
        hBondAcceptors: { value: null, provenance: 'unavailable' },
        rotatableBonds: { value: null, provenance: 'unavailable' },
        tpsa: { value: null, provenance: 'unavailable' },
        logP: { value: null, provenance: 'unavailable' },
        meltingPoint: { value: null, provenance: 'unavailable' },
        boilingPoint: { value: null, provenance: 'unavailable' },
        dipoleMoment: { value: null, provenance: 'unavailable' },
      },
      applications: [category],
      references: ['ChemLab Molecular Library'],
      atoms: [],
      bonds: [],
    }),
    []
  );

  useEffect(() => {
    if (!needsAsyncResolution) return;
    let active = true;
    setLoadingStructure(true);
    setResolutionError(null);

    const load = async () => {
      try {
        const parsedCid = cid ? Number(cid) : undefined;
        const parsedId = offlineId ? Number(offlineId) : undefined;

        const rec = isOfflineRoute
          ? await getOfflineCompoundByCidOrId({
              cid: Number.isFinite(parsedCid) ? parsedCid : null,
              id: Number.isFinite(parsedId) ? parsedId : null,
              name: name ?? null,
            })
          : await resolveCompoundStructure(unifiedMol!.name, null);

        if (!active) return;

        if (!rec) {
          if (unifiedMol) {
            setResolvedMol(
              buildUnavailableRecord(
                unifiedMol.id,
                unifiedMol.name,
                unifiedMol.formula,
                unifiedMol.category,
                unifiedMol.keyProperty
              )
            );
            setResolutionError(
              'Validated structure data for this molecule is not in the offline bundle and PubChem could not be reached.'
            );
          } else {
            setResolvedMol(null);
          }
          return;
        }

        const parsed = parseSdfToStructure(rec.sdf_3d);
        const mwVal = rec.molecular_weight
          ? `${rec.molecular_weight.toFixed(2)} g/mol`
          : null;

        const built: MoleculeRecord = {
          id: unifiedMol?.id ?? `offline-${rec.cid ?? rec.id}`,
          commonName: unifiedMol?.name ?? rec.name,
          iupacName: rec.iupac_name || unifiedMol?.name || rec.name,
          formula: unifiedMol?.formula ?? rec.formula,
          molecularWeight: mwVal
            ? {
                value: mwVal,
                provenance: 'verified',
                source:
                  rec.source === 'pubchem-cache'
                    ? 'PubChem (Cached)'
                    : 'Offline SQLite (PubChem)',
              }
            : { value: null, provenance: 'unavailable' },
          smiles: rec.smiles || 'Unavailable',
          pubchemCid: rec.cid ?? 0,
          geometry: parsed?.is3D
            ? '3D PubChem Conformer'
            : parsed
            ? '2D Structural Layout'
            : 'Coordinates Unavailable',
          bondSummary: parsed
            ? `${parsed.atoms.length} atoms · ${parsed.bonds.length} bonds`
            : `${rec.atom_count || 0} atoms (structure coordinates unavailable)`,
          description:
            unifiedMol?.keyProperty || rec.description || rec.category,
          conformerNote: parsed?.is3D
            ? '3D SDF coordinates loaded from validated PubChem structure.'
            : parsed
            ? '2D SDF coordinates loaded; 3D conformer unavailable for this entry.'
            : 'Validated SDF coordinates unavailable for this entry.',
          properties: {
            hBondDonors: { value: null, provenance: 'unavailable' },
            hBondAcceptors: { value: null, provenance: 'unavailable' },
            rotatableBonds: { value: null, provenance: 'unavailable' },
            tpsa: { value: null, provenance: 'unavailable' },
            logP: { value: null, provenance: 'unavailable' },
            meltingPoint: { value: null, provenance: 'unavailable' },
            boilingPoint: { value: null, provenance: 'unavailable' },
            dipoleMoment: { value: null, provenance: 'unavailable' },
          },
          applications: [unifiedMol?.category ?? rec.category],
          references: ['PubChem PUG REST (Validated SDF Structure)'],
          atoms: parsed?.atoms ?? [],
          bonds: parsed?.bonds ?? [],
        };
        setResolvedMol(built);
      } catch {
        if (!active) return;
        if (unifiedMol) {
          setResolvedMol(
            buildUnavailableRecord(
              unifiedMol.id,
              unifiedMol.name,
              unifiedMol.formula,
              unifiedMol.category,
              unifiedMol.keyProperty
            )
          );
          setResolutionError('Unable to resolve structure from PubChem right now.');
        }
      } finally {
        if (active) setLoadingStructure(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [
    needsAsyncResolution,
    isOfflineRoute,
    cid,
    offlineId,
    name,
    unifiedMol,
    retryToken,
    buildUnavailableRecord,
  ]);

  const molecule = useMemo(
    () => staticMolecule ?? resolvedMol ?? undefined,
    [staticMolecule, resolvedMol]
  );

  if (loadingStructure) {
    return (
      <ScreenContainer>
        <View style={{ padding: 36, alignItems: 'center', gap: 12 }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
            Loading validated 2D & 3D structure...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!molecule) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Molecule Not Found"
          message="Could not locate the requested molecule in the library."
          actionLabel="Back to Explorer"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const bookmarkTargetId = unifiedMol?.id ?? molecule.id;
  const bookmarked = isBookmarked(bookmarkTargetId) || isBookmarked(molecule.id);
  const difficulty = unifiedMol?.difficulty;
  const difficultyColor =
    difficulty === 'Beginner'
      ? theme.colors.secondary
      : difficulty === 'Intermediate'
      ? theme.colors.primary
      : theme.colors.accentAmber;

  const renderProp = (label: string, item: SourcedValue<string | number>) => {
    const badgeColor =
      item.provenance === 'verified'
        ? theme.colors.success
        : item.provenance === 'estimated'
        ? theme.colors.warning
        : theme.colors.textMuted;

    return (
      <View
        key={label}
        style={[
          styles.propRow,
          {
            backgroundColor: theme.colors.backgroundSecondary,
            borderColor: theme.colors.border,
          },
        ]}>
        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {label}
          </Text>
          {item.source ? (
            <Text style={[theme.typography.label, { color: theme.colors.textMuted, fontSize: 10 }]}>
              {item.source}
            </Text>
          ) : null}
        </View>
        <View style={styles.propRight}>
          <Text style={[theme.typography.bodyMedium, { color: theme.colors.text }]}>
            {item.value !== null ? String(item.value) : 'Unavailable'}
          </Text>
          <Text style={[theme.typography.label, { color: badgeColor, fontSize: 10 }]}>
            {provenanceLabel(item.provenance)}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBtn,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.glassBorder,
            },
          ]}>
          <Ionicons name="arrow-back" size={20} color={theme.colors.text} />
        </Pressable>

        <View style={{ flex: 1 }}>
          <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
            {molecule.formula}
            {molecule.pubchemCid ? ` · CID ${molecule.pubchemCid}` : ''}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {molecule.commonName}
          </Text>
        </View>

        <Pressable
          onPress={() => toggleBookmark(bookmarkTargetId)}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark molecule'}
          style={[
            styles.circleBtn,
            {
              backgroundColor: bookmarked ? theme.colors.primarySoft : theme.colors.surface,
              borderColor: bookmarked ? theme.colors.primary : theme.colors.glassBorder,
            },
          ]}>
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={19}
            color={bookmarked ? theme.colors.primary : theme.colors.text}
          />
        </Pressable>
      </View>

      {/* 2D / 3D Viewer Switcher */}
      <View
        style={[
          styles.viewerTabs,
          {
            backgroundColor: '#0B1728',
            borderColor: 'rgba(34, 211, 238, 0.24)',
          },
        ]}>
        {(['2d', '3d'] as const).map((m) => {
          const active = viewerMode === m;
          const activeColor = m === '2d' ? '#22D3EE' : '#10B981';
          return (
            <Pressable
              key={m}
              onPress={() => setViewerMode(m)}
              style={[
                styles.viewerTabBtn,
                {
                  backgroundColor: active ? `${activeColor}22` : 'transparent',
                  borderColor: active ? activeColor : 'transparent',
                },
              ]}>
              <Ionicons
                name={m === '2d' ? 'git-network-outline' : 'cube-outline'}
                size={16}
                color={active ? activeColor : '#B8C7DA'}
              />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? activeColor : '#B8C7DA',
                    fontWeight: '700',
                  },
                ]}>
                {m === '2d' ? '2D Structure' : '3D Conformer'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <GlassCard variant="instrument" accentColor={theme.colors.primary} style={styles.cardGap}>
        {molecule.atoms.length === 0 ? (
          <View style={styles.unresolvedBox}>
            <Ionicons name="cloud-offline-outline" size={28} color={theme.colors.warning} />
            <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 10 }]}>
              Structure Coordinates Unavailable
            </Text>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, textAlign: 'center', marginTop: 4 },
              ]}>
              {resolutionError ??
                'Validated 2D/3D coordinates could not be resolved offline. Connect to the internet to fetch from PubChem.'}
            </Text>
            <Pressable
              onPress={() => setRetryToken((t) => t + 1)}
              style={[
                styles.retryBtn,
                { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
              ]}>
              <Ionicons name="refresh" size={15} color={theme.colors.primary} />
              <Text style={[theme.typography.label, { color: theme.colors.primary }]}>
                Retry PubChem Lookup
              </Text>
            </Pressable>
          </View>
        ) : viewerMode === '2d' ? (
          <Molecule2DViewer molecule={molecule} />
        ) : (
          <Molecule3DViewer molecule={molecule} />
        )}
      </GlassCard>

      {/* Identity & Structure Summary */}
      <GlassCard style={styles.cardGap}>
        <View style={styles.badgesRow}>
          {difficulty ? <Badge label={difficulty} color={difficultyColor} dot /> : null}
          <Badge label={molecule.geometry} color={theme.colors.secondary} />
          <Badge
            label={molecule.molecularWeight.value ?? 'MW Unavailable'}
            color={theme.colors.primary}
          />
        </View>
        <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 10 }]}>
          {molecule.commonName}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 2 }]}>
          IUPAC: {molecule.iupacName}
        </Text>
        <Text
          style={{
            color: theme.colors.primary,
            fontFamily: 'SpaceMono',
            fontSize: 12.5,
            marginTop: 6,
          }}>
          SMILES: {molecule.smiles}
        </Text>
        <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 10 }]}>
          {molecule.description}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.secondary, marginTop: 8 }]}>
          Bonding: {molecule.bondSummary}
        </Text>
      </GlassCard>

      {/* Properties */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Physicochemical Properties
        </Text>
        <View style={{ gap: 8 }}>
          {renderProp('Molecular Weight', molecule.molecularWeight)}
          {renderProp('H-Bond Donors', molecule.properties.hBondDonors)}
          {renderProp('H-Bond Acceptors', molecule.properties.hBondAcceptors)}
          {renderProp('Rotatable Bonds', molecule.properties.rotatableBonds)}
          {renderProp('TPSA', molecule.properties.tpsa)}
          {renderProp('LogP (Octanol–Water)', molecule.properties.logP)}
          {renderProp('Melting Point', molecule.properties.meltingPoint)}
          {renderProp('Boiling Point', molecule.properties.boilingPoint)}
          {renderProp('Dipole Moment', molecule.properties.dipoleMoment)}
        </View>
      </GlassCard>

      {/* Applications & References */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text }]}>
          Applications & Context
        </Text>
        {molecule.applications.map((appItem) => (
          <Text
            key={appItem}
            style={[theme.typography.caption, { color: theme.colors.textSecondary, marginTop: 4 }]}>
            • {appItem}
          </Text>
        ))}

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 14 }]}>
          Scientific References
        </Text>
        {molecule.references.map((ref) => (
          <Text
            key={ref}
            style={[theme.typography.caption, { color: theme.colors.textMuted, marginTop: 4 }]}>
            • {ref}
          </Text>
        ))}
      </GlassCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerTabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
    marginBottom: 12,
  },
  viewerTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 40,
    borderRadius: 8,
    borderWidth: 1,
  },
  cardGap: {
    marginBottom: 14,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
  },
  propRight: {
    alignItems: 'flex-end',
  },
  unresolvedBox: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtn: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
    borderWidth: 1,
  },
});
