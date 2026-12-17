import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useChemLabTheme } from '@/context/ThemeContext';
import { getMoleculeById, MoleculeRecord } from '@/data/moleculesData';
import { provenanceLabel, SourcedValue } from '@/services/chemistryDataService';
import { getOfflineCompoundByCidOrId } from '@/services/offlineCompoundDb';
import { parseSdfToStructure } from '@/services/sdfParser';
import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GlassCard } from '@/components/ui/GlassCard';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/StateViews';
import { Molecule2DViewer } from '@/components/explore/Molecule2DViewer';
import { Molecule3DViewer } from '@/components/explore/Molecule3DViewer';

export default function MoleculeDetailScreen() {
  const { moleculeId, cid, offlineId, name } = useLocalSearchParams<{
    moleculeId: string;
    cid?: string;
    offlineId?: string;
    name?: string;
  }>();
  const { theme, isBookmarked, toggleBookmark } = useChemLabTheme();
  const router = useRouter();

  const [viewerMode, setViewerMode] = useState<'2d' | '3d'>('2d');
  const staticMolecule = moleculeId ? getMoleculeById(moleculeId) : undefined;
  const isOfflineRoute = Boolean(!staticMolecule && moleculeId?.startsWith('offline-'));

  const [offlineMol, setOfflineMol] = useState<MoleculeRecord | null>(null);
  const [loadingOffline, setLoadingOffline] = useState(isOfflineRoute);

  useEffect(() => {
    if (!isOfflineRoute) return;
    let active = true;
    setLoadingOffline(true);
    const parsedCid = cid ? Number(cid) : undefined;
    const parsedId = offlineId ? Number(offlineId) : undefined;
    getOfflineCompoundByCidOrId({
      cid: Number.isFinite(parsedCid) ? parsedCid : null,
      id: Number.isFinite(parsedId) ? parsedId : null,
      name: name ?? null,
    })
      .then((rec) => {
        if (!active || !rec) return;
        const parsed = parseSdfToStructure(rec.sdf_3d);
        const mwVal = rec.molecular_weight ? `${rec.molecular_weight.toFixed(2)} g/mol` : 'Unavailable';
        const built: MoleculeRecord = {
          id: `offline-${rec.cid ?? rec.id}`,
          commonName: rec.name,
          iupacName: rec.iupac_name || rec.name,
          formula: rec.formula,
          molecularWeight: {
            value: mwVal,
            provenance: 'verified',
            source: rec.source === 'pubchem-cache' ? 'PubChem (Cached)' : 'Offline SQLite (PubChem)',
          },
          smiles: rec.smiles || 'Unavailable',
          pubchemCid: rec.cid ?? 0,
          geometry: parsed?.is3D ? '3D PubChem Conformer' : '2D Structural Layout',
          bondSummary: parsed
            ? `${parsed.atoms.length} atoms · ${parsed.bonds.length} bonds`
            : `${rec.atom_count || 0} atoms (structure coordinates unavailable)`,
          description: rec.description || `${rec.category} · ${rec.academic_level}`,
          conformerNote: parsed?.is3D
            ? '3D SDF coordinates loaded from offline SQLite bundle (PubChem).'
            : '2D SDF coordinates loaded offline; 3D conformer unavailable for this entry.',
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
          applications: [rec.category, rec.academic_level],
          references: ['PubChem PUG REST (Pre-seeded Offline SQLite Bundle)'],
          atoms: parsed?.atoms ?? [],
          bonds: parsed?.bonds ?? [],
        };
        setOfflineMol(built);
      })
      .finally(() => {
        if (active) setLoadingOffline(false);
      });
    return () => {
      active = false;
    };
  }, [isOfflineRoute, cid, offlineId, name]);

  const molecule = useMemo(
    () => staticMolecule ?? offlineMol ?? undefined,
    [staticMolecule, offlineMol]
  );

  if (loadingOffline) {
    return (
      <ScreenContainer>
        <View style={{ padding: 32, alignItems: 'center', gap: 12 }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
            Loading offline compound structure...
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
          message="Could not locate the requested molecule in the local library."
          actionLabel="Back to Explorer"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const bookmarked = isBookmarked(molecule.id);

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
            {molecule.formula} · CID {molecule.pubchemCid}
          </Text>
          <Text style={[theme.typography.h3, { color: theme.colors.text }]} numberOfLines={1}>
            {molecule.commonName}
          </Text>
        </View>

        <Pressable
          onPress={() => toggleBookmark(molecule.id)}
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
      <View style={styles.viewerTabs}>
        {(['2d', '3d'] as const).map((m) => {
          const active = viewerMode === m;
          return (
            <Pressable
              key={m}
              onPress={() => setViewerMode(m)}
              style={[
                styles.viewerTabBtn,
                {
                  backgroundColor: active ? theme.colors.primarySoft : theme.colors.surface,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}>
              <Ionicons
                name={m === '2d' ? 'git-network-outline' : 'cube-outline'}
                size={16}
                color={active ? theme.colors.primary : theme.colors.textSecondary}
              />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: active ? theme.colors.primary : theme.colors.textSecondary,
                    fontWeight: '700',
                  },
                ]}>
                {m === '2d' ? '2D Structure' : '3D Conformer'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <GlassCard accentColor={theme.colors.primary} style={styles.cardGap}>
        {viewerMode === '2d' ? (
          <Molecule2DViewer molecule={molecule} />
        ) : (
          <Molecule3DViewer molecule={molecule} />
        )}
      </GlassCard>

      {/* Identity & Structure Summary */}
      <GlassCard style={styles.cardGap}>
        <View style={styles.badgesRow}>
          <Badge label={molecule.geometry} color={theme.colors.secondary} />
          <Badge label={molecule.molecularWeight.value ?? 'N/A'} color={theme.colors.primary} />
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
        <Text style={[theme.typography.caption, { color: theme.colors.text, marginTop: 8 }]}>
          Bonding: {molecule.bondSummary}
        </Text>
      </GlassCard>

      {/* Molecular Properties */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 10 }]}>
          Molecular & Physical Properties
        </Text>
        <View style={{ gap: 8 }}>
          {renderProp('Molecular Weight', molecule.molecularWeight)}
          {renderProp('Hydrogen Bond Donors', molecule.properties.hBondDonors)}
          {renderProp('Hydrogen Bond Acceptors', molecule.properties.hBondAcceptors)}
          {renderProp('Rotatable Bonds', molecule.properties.rotatableBonds)}
          {renderProp('Topological Polar Surface Area (TPSA)', molecule.properties.tpsa)}
          {renderProp('LogP (Octanol–Water)', molecule.properties.logP)}
          {renderProp('Melting Point', molecule.properties.meltingPoint)}
          {renderProp('Boiling Point', molecule.properties.boilingPoint)}
          {renderProp('Dipole Moment', molecule.properties.dipoleMoment)}
        </View>
      </GlassCard>

      {/* Applications & References */}
      <GlassCard style={styles.cardGap}>
        <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
          Common Applications
        </Text>
        {molecule.applications.map((app) => (
          <Text key={app} style={[theme.typography.caption, { color: theme.colors.textSecondary, marginBottom: 4 }]}>
            • {app}
          </Text>
        ))}

        <Text style={[theme.typography.h3, { color: theme.colors.text, marginTop: 12, marginBottom: 6 }]}>
          Scientific References
        </Text>
        {molecule.references.map((ref) => (
          <Text key={ref} style={[theme.typography.caption, { color: theme.colors.textMuted, marginBottom: 3 }]}>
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
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerTabs: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  viewerTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
  },
  cardGap: {
    marginBottom: 14,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  propRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  propRight: {
    alignItems: 'flex-end',
  },
});
