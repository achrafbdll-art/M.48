import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  EngagementTargetDoc,
  EngagementTargetType,
  SupportEntryDoc,
  SupportTargetRef,
} from '../types/board';
import {
  isValidFirestoreId,
  SUPPORT_LIMITS,
  validateSupportSubmission,
} from '../utils/boardLogic';

function normalizeTargetType(raw: unknown): EngagementTargetType {
  if (raw === 'clip' || raw === 'release' || raw === 'reel') {
    return raw;
  }
  return 'section';
}

function readNumericField(data: Record<string, unknown>, primary: string, fallback?: string): number {
  const v = data[primary];
  if (typeof v === 'number' && Number.isFinite(v)) {
    return Math.trunc(v);
  }
  if (fallback) {
    const f = data[fallback];
    if (typeof f === 'number' && Number.isFinite(f)) {
      return Math.trunc(f);
    }
  }
  return 0;
}

export function subscribeToEngagement(callbacks: {
  onTargets: (targets: Record<string, EngagementTargetDoc>) => void;
  onFeed: (entries: SupportEntryDoc[]) => void;
  onError?: (err: Error) => void;
}): () => void {
  const targetsQuery = query(
    collection(db, 'engagement'),
    where('targetType', 'in', ['section', 'clip', 'release', 'reel']),
    limit(100)
  );

  const feedQuery = query(
    collection(db, 'supportFeed'),
    where('createdAt', '>', new Date('2020-01-01T00:00:00Z')),
    orderBy('createdAt', 'desc'),
    limit(12)
  );

  const unsubTargets = onSnapshot(
    targetsQuery,
    (snap) => {
      const next: Record<string, EngagementTargetDoc> = {};
      snap.docs.forEach((d) => {
        const data = d.data() as Record<string, unknown>;
        const targetId = String(data.targetId || d.id);
        next[targetId] = {
          targetId,
          targetType: normalizeTargetType(data.targetType),
          title: String(data.title || data.targetTitle || targetId),
          gemsCount: readNumericField(data, 'gemsCount', 'gemCount'),
          usdTotal: readNumericField(data, 'usdTotal'),
          supportersCount: readNumericField(data, 'supportersCount', 'supportCount'),
          updatedAt: data.updatedAt,
        };
      });
      callbacks.onTargets(next);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'engagement');
      } catch (wrapped) {
        callbacks.onError?.(wrapped as Error);
      }
    }
  );

  const unsubFeed = onSnapshot(
    feedQuery,
    (snap) => {
      const entries: SupportEntryDoc[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          targetId: String(data.targetId || ''),
          targetType: normalizeTargetType(data.targetType),
          targetTitle: String(data.targetTitle || ''),
          kind: data.kind === 'usd' ? 'usd' : 'gem',
          amountUsd: readNumericField(data, 'amountUsd'),
          gemDelta: readNumericField(data, 'gemDelta') || 1,
          supporterName: String(data.supporterName || 'Visiteur M48'),
          message: String(data.message || ''),
          senderUid: String(data.senderUid || ''),
          createdAt: data.createdAt,
        };
      });
      callbacks.onFeed(entries);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'supportFeed');
      } catch (wrapped) {
        callbacks.onError?.(wrapped as Error);
      }
    }
  );

  return () => {
    unsubTargets();
    unsubFeed();
  };
}

function buildFeedEntryId(prefix: 'gem' | 'usd'): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${stamp}-${rand}`;
}

export async function sendVisitorGem(
  target: SupportTargetRef,
  senderUid: string | null,
  supporterName = 'Visiteur M48'
): Promise<void> {
  if (!isValidFirestoreId(target.targetId)) {
    throw new Error('Identifiant de cible invalide.');
  }

  const safeTitle = target.title.trim().slice(0, SUPPORT_LIMITS.targetTitleMax) || target.targetId;
  const safeName =
    supporterName.trim().slice(0, SUPPORT_LIMITS.supporterNameMax) || 'Visiteur M48';
  const cleanSenderUid = senderUid && isValidFirestoreId(senderUid) ? senderUid : '';

  const targetRef = doc(db, 'engagement', target.targetId);
  const entryId = buildFeedEntryId('gem');
  const feedRef = doc(db, 'supportFeed', entryId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(targetRef);
      if (!snap.exists()) {
        tx.set(targetRef, {
          targetId: target.targetId,
          targetType: target.targetType,
          title: safeTitle,
          gemsCount: 1,
          usdTotal: 0,
          supportersCount: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const data = snap.data() as Record<string, unknown>;
        const currentGems = readNumericField(data, 'gemsCount', 'gemCount');
        const currentUsd = readNumericField(data, 'usdTotal');
        const currentSupporters = readNumericField(data, 'supportersCount', 'supportCount');
        tx.set(targetRef, {
          targetId: String(data.targetId || target.targetId),
          targetType: normalizeTargetType(data.targetType || target.targetType),
          title: safeTitle,
          gemsCount: currentGems + 1,
          usdTotal: currentUsd,
          supportersCount: currentSupporters + 1,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(feedRef, {
        targetId: target.targetId,
        targetType: target.targetType,
        targetTitle: safeTitle,
        kind: 'gem',
        amountUsd: 0,
        gemDelta: 1,
        supporterName: safeName,
        message: '',
        senderUid: cleanSenderUid,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `engagement/${target.targetId}`);
  }
}

export async function sendVisitorSupport(
  target: SupportTargetRef,
  amountUsd: number,
  supporterName: string,
  message: string,
  senderUid: string | null
): Promise<void> {
  if (!isValidFirestoreId(target.targetId)) {
    throw new Error('Identifiant de cible invalide.');
  }

  const check = validateSupportSubmission({ amountUsd, supporterName, message });
  if (!check.ok || !check.value) {
    throw new Error(check.error || 'Montant invalide.');
  }

  const safeTitle = target.title.trim().slice(0, SUPPORT_LIMITS.targetTitleMax) || target.targetId;
  const cleanSenderUid = senderUid && isValidFirestoreId(senderUid) ? senderUid : '';
  const { amountUsd: usd, supporterName: safeName, message: safeMessage } = check.value;

  const targetRef = doc(db, 'engagement', target.targetId);
  const entryId = buildFeedEntryId('usd');
  const feedRef = doc(db, 'supportFeed', entryId);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(targetRef);
      if (!snap.exists()) {
        tx.set(targetRef, {
          targetId: target.targetId,
          targetType: target.targetType,
          title: safeTitle,
          gemsCount: usd,
          usdTotal: usd,
          supportersCount: 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const data = snap.data() as Record<string, unknown>;
        const currentGems = readNumericField(data, 'gemsCount', 'gemCount');
        const currentUsd = readNumericField(data, 'usdTotal');
        const currentSupporters = readNumericField(data, 'supportersCount', 'supportCount');

        tx.set(targetRef, {
          targetId: String(data.targetId || target.targetId),
          targetType: normalizeTargetType(data.targetType || target.targetType),
          title: safeTitle,
          gemsCount: currentGems + usd,
          usdTotal: currentUsd + usd,
          supportersCount: currentSupporters + 1,
          updatedAt: serverTimestamp(),
        });
      }

      tx.set(feedRef, {
        targetId: target.targetId,
        targetType: target.targetType,
        targetTitle: safeTitle,
        kind: 'usd',
        amountUsd: usd,
        gemDelta: usd,
        supporterName: safeName,
        message: safeMessage,
        senderUid: cleanSenderUid,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `engagement/${target.targetId}`);
  }
}
