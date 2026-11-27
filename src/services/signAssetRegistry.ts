import { getSignAnimation } from '@/data/signAnimationMap';
import { SIGN_BY_ID, SIGN_DICTIONARY } from '@/data/signDictionary';
import { SIGN_REVIEW_STATUS } from '@/data/signAssets';
import type { SignId, SignVerificationStatus } from '@/types/sign';

/**
 * Pluggable sign-asset registry.
 *
 * The translation engine asks this registry whether a sign has a playable
 * asset. Today every playable asset is an authored procedural clip. A future
 * video, Lottie, or 3D-rig asset can be registered here without changing the
 * sentence analyzer or the translation pipeline. `playable` stays false until
 * the current avatar player can actually render the asset kind.
 */
export type SignAssetKind = 'procedural' | 'video' | 'lottie' | 'rig';

export type SignAssetRecord = {
  signId: SignId;
  kind: SignAssetKind;
  animationKey: string | null;
  /** The asset exists in the project or a bundled registry. */
  available: boolean;
  /** The current 2D avatar player can render this asset. */
  playable: boolean;
  verification: SignVerificationStatus;
  reviewStatus: string;
  source: string;
  license: string;
  movementNotes: string;
};

const registry = new Map<SignId, SignAssetRecord>();

function buildDefaultRecord(signId: SignId): SignAssetRecord {
  const entry = SIGN_BY_ID[signId];
  const animation = getSignAnimation(entry.animationKey);

  return {
    signId,
    kind: 'procedural',
    animationKey: entry.animationKey,
    available: animation !== null,
    playable: animation !== null,
    verification: entry.verification,
    reviewStatus: SIGN_REVIEW_STATUS,
    source: animation?.source ?? 'Vocabulary entry without a bundled animation',
    license: animation?.license ?? 'No bundled asset',
    movementNotes: entry.movementNotes,
  };
}

for (const entry of SIGN_DICTIONARY) {
  registry.set(entry.id, buildDefaultRecord(entry.id));
}

export function getSignAsset(signId: SignId): SignAssetRecord {
  const existing = registry.get(signId);
  if (existing) {
    return existing;
  }

  const created = buildDefaultRecord(signId);
  registry.set(signId, created);
  return created;
}

export function registerSignAsset(record: SignAssetRecord): void {
  registry.set(record.signId, record);
}

export function hasPlayableAsset(signId: SignId): boolean {
  return getSignAsset(signId).playable;
}

export function getAssetRegistryStats() {
  let playable = 0;
  let available = 0;

  for (const record of registry.values()) {
    if (record.available) {
      available += 1;
    }
    if (record.playable) {
      playable += 1;
    }
  }

  return {
    total: registry.size,
    available,
    playable,
  };
}
