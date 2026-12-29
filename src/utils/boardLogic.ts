import type {
  BoardFilterState,
  BoardTaskDoc,
  ColumnId,
  EngagementTargetDoc,
  TaskCategory,
  TaskPriority,
} from '../types/board';

export const BOARD_LIMITS = {
  boardTitleMin: 1,
  boardTitleMax: 80,
  boardSubtitleMax: 160,
  taskTitleMin: 1,
  taskTitleMax: 120,
  taskDescriptionMax: 600,
  assigneeNameMax: 80,
  emailMin: 5,
  emailMax: 160,
  idMax: 128,
} as const;

export const VALID_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const VALID_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const DEFAULT_COLUMN_ORDER: ColumnId[] = ['todo', 'in_progress', 'done'];

export const COLUMN_META: Record<
  ColumnId,
  { label: string; shortLabel: string; emptyHint: string }
> = {
  todo: {
    label: 'To Do',
    shortLabel: 'To Do',
    emptyHint: 'No tasks queued in To Do.',
  },
  in_progress: {
    label: 'In Progress',
    shortLabel: 'In Progress',
    emptyHint: 'Drag a card here when work starts.',
  },
  done: {
    label: 'Done',
    shortLabel: 'Done',
    emptyHint: 'Completed deliverables land here.',
  },
};

export const TASK_PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];
export const TASK_CATEGORIES: TaskCategory[] = [
  'Audio',
  'Visuals',
  'Press',
  'Live',
  'General',
];

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= BOARD_LIMITS.idMax &&
    VALID_ID_PATTERN.test(id)
  );
}

export function normalizeColumnOrder(order?: readonly string[] | null): ColumnId[] {
  if (!order || order.length !== 3) {
    return [...DEFAULT_COLUMN_ORDER];
  }
  const allowed = new Set<ColumnId>(DEFAULT_COLUMN_ORDER);
  const seen = new Set<ColumnId>();
  const cleaned: ColumnId[] = [];
  for (const item of order) {
    if (allowed.has(item as ColumnId) && !seen.has(item as ColumnId)) {
      seen.add(item as ColumnId);
      cleaned.push(item as ColumnId);
    }
  }
  return cleaned.length === 3 ? cleaned : [...DEFAULT_COLUMN_ORDER];
}

export interface ValidationResult<T> {
  ok: boolean;
  value?: T;
  error?: string;
}

export interface TaskInputPayload {
  title: string;
  description: string;
  status: ColumnId;
  priority: TaskPriority;
  category: TaskCategory;
  assigneeName: string;
}

export function validateTaskInput(input: TaskInputPayload): ValidationResult<TaskInputPayload> {
  const title = input.title.trim();
  const description = input.description.trim();
  const assigneeName = input.assigneeName.trim();

  if (title.length < BOARD_LIMITS.taskTitleMin) {
    return { ok: false, error: 'Task title is required.' };
  }
  if (title.length > BOARD_LIMITS.taskTitleMax) {
    return {
      ok: false,
      error: `Task title must be at most ${BOARD_LIMITS.taskTitleMax} characters.`,
    };
  }
  if (description.length > BOARD_LIMITS.taskDescriptionMax) {
    return {
      ok: false,
      error: `Description must be at most ${BOARD_LIMITS.taskDescriptionMax} characters.`,
    };
  }
  if (assigneeName.length > BOARD_LIMITS.assigneeNameMax) {
    return {
      ok: false,
      error: `Assignee name must be at most ${BOARD_LIMITS.assigneeNameMax} characters.`,
    };
  }
  if (!DEFAULT_COLUMN_ORDER.includes(input.status)) {
    return { ok: false, error: 'Invalid column status.' };
  }
  if (!TASK_PRIORITIES.includes(input.priority)) {
    return { ok: false, error: 'Invalid task priority.' };
  }
  if (!TASK_CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Invalid task category.' };
  }

  return {
    ok: true,
    value: {
      title,
      description,
      status: input.status,
      priority: input.priority,
      category: input.category,
      assigneeName,
    },
  };
}

export function validateBoardInput(
  title: string,
  subtitle: string
): ValidationResult<{ title: string; subtitle: string }> {
  const cleanTitle = title.trim();
  const cleanSubtitle = subtitle.trim();
  if (cleanTitle.length < BOARD_LIMITS.boardTitleMin) {
    return { ok: false, error: 'Board title is required.' };
  }
  if (cleanTitle.length > BOARD_LIMITS.boardTitleMax) {
    return {
      ok: false,
      error: `Board title must be at most ${BOARD_LIMITS.boardTitleMax} characters.`,
    };
  }
  if (cleanSubtitle.length > BOARD_LIMITS.boardSubtitleMax) {
    return {
      ok: false,
      error: `Board subtitle must be at most ${BOARD_LIMITS.boardSubtitleMax} characters.`,
    };
  }
  return { ok: true, value: { title: cleanTitle, subtitle: cleanSubtitle } };
}

export function validateEmailAlert(
  email: string,
  consentAccepted: boolean
): ValidationResult<{ email: string }> {
  const cleanEmail = email.trim();
  if (
    cleanEmail.length < BOARD_LIMITS.emailMin ||
    cleanEmail.length > BOARD_LIMITS.emailMax ||
    !VALID_EMAIL_PATTERN.test(cleanEmail)
  ) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!consentAccepted) {
    return { ok: false, error: 'Please confirm updates consent first.' };
  }
  return { ok: true, value: { email: cleanEmail } };
}

export function filterTasks(
  tasks: readonly BoardTaskDoc[],
  filters: BoardFilterState
): BoardTaskDoc[] {
  const needle = filters.search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.category !== 'all' && task.category !== filters.category) {
      return false;
    }
    if (filters.onlyMine) {
      const matchesUid =
        Boolean(filters.currentUid) &&
        (task.assigneeUid === filters.currentUid || task.createdBy === filters.currentUid);
      const matchesName =
        Boolean(filters.currentUserName) &&
        task.assigneeName.toLowerCase() === filters.currentUserName!.toLowerCase();
      if (!matchesUid && !matchesName) {
        return false;
      }
    }
    if (needle.length > 0) {
      const hay = `${task.title} ${task.description} ${task.assigneeName} ${task.category}`.toLowerCase();
      if (!hay.includes(needle)) {
        return false;
      }
    }
    return true;
  });
}

export function groupTasksByColumn(
  tasks: readonly BoardTaskDoc[],
  columnOrder: readonly ColumnId[]
): Record<ColumnId, BoardTaskDoc[]> {
  const grouped: Record<ColumnId, BoardTaskDoc[]> = {
    todo: [],
    in_progress: [],
    done: [],
  };
  for (const col of normalizeColumnOrder(columnOrder)) {
    grouped[col] = [];
  }
  for (const task of tasks) {
    const col = DEFAULT_COLUMN_ORDER.includes(task.status) ? task.status : 'todo';
    grouped[col].push(task);
  }
  for (const col of DEFAULT_COLUMN_ORDER) {
    grouped[col].sort((a, b) => a.order - b.order);
  }
  return grouped;
}

export function reorderColumns(
  currentOrder: readonly ColumnId[],
  sourceCol: ColumnId,
  targetCol: ColumnId
): ColumnId[] {
  const normalized = normalizeColumnOrder(currentOrder);
  if (sourceCol === targetCol) {
    return normalized;
  }
  const fromIdx = normalized.indexOf(sourceCol);
  const toIdx = normalized.indexOf(targetCol);
  if (fromIdx === -1 || toIdx === -1) {
    return normalized;
  }
  const next = [...normalized];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

export function computeNextTaskOrder(
  tasks: readonly BoardTaskDoc[],
  targetStatus: ColumnId
): number {
  const colTasks = tasks.filter((t) => t.status === targetStatus);
  if (colTasks.length === 0) {
    return 1000;
  }
  const maxOrder = colTasks.reduce((max, t) => Math.max(max, t.order), 0);
  return Math.min(1000000, maxOrder + 1000);
}

export function moveTaskAcrossColumns(
  tasks: readonly BoardTaskDoc[],
  taskId: string,
  targetStatus: ColumnId,
  targetIndex?: number
): BoardTaskDoc[] {
  const targetTask = tasks.find((t) => t.id === taskId);
  if (!targetTask) {
    return [...tasks];
  }

  const destTasks = tasks
    .filter((t) => t.status === targetStatus && t.id !== taskId)
    .sort((a, b) => a.order - b.order);

  const clampedIndex =
    typeof targetIndex === 'number'
      ? Math.max(0, Math.min(destTasks.length, targetIndex))
      : destTasks.length;

  const updatedMoved: BoardTaskDoc = {
    ...targetTask,
    status: targetStatus,
  };

  destTasks.splice(clampedIndex, 0, updatedMoved);

  const reindexedDest = destTasks.map((t, idx) => ({
    ...t,
    order: (idx + 1) * 1000,
  }));

  const destMap = new Map(reindexedDest.map((t) => [t.id, t]));
  return tasks.map((t) => destMap.get(t.id) ?? t);
}

export function buildShareUrl(origin: string, boardId: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanId = encodeURIComponent(boardId);
  return `${cleanOrigin}/?board=${cleanId}#board`;
}

export function parseBoardIdFromSearch(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('board');
    if (!raw) return null;
    const trimmed = raw.trim();
    return isValidFirestoreId(trimmed) ? trimmed : null;
  } catch {
    return null;
  }
}

export function generateBoardId(prefix = 'm48'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const stamp = Date.now().toString(36).slice(-4);
  return `${prefix}-${stamp}${rand}`;
}

export function buildYouTubeEmbedUrl(videoId: string, playlistId?: string): string {
  if (playlistId && VALID_ID_PATTERN.test(playlistId)) {
    return `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&rel=0`;
  }
  const cleanId = VALID_ID_PATTERN.test(videoId) ? videoId : 'VlUcWj37578';
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cleanId)}?rel=0`;
}

export function buildSpotifyEmbedUrl(type: 'artist' | 'album' | 'track', id: string): string {
  const cleanId = VALID_ID_PATTERN.test(id) ? id : '2ORmu3PJ825VSiXknGy6Ma';
  return `https://open.spotify.com/embed/${type}/${encodeURIComponent(cleanId)}?utm_source=generator&theme=0`;
}

export function buildInstagramEmbedUrl(reelId: string): string {
  const cleanId = VALID_ID_PATTERN.test(reelId) ? reelId : 'DclUwx6M5Ec';
  return `https://www.instagram.com/reel/${encodeURIComponent(cleanId)}/embed/`;
}

export function filterInstagramReels<T extends { category: 'artist' | 'collab' }>(
  reels: readonly T[],
  filter: 'all' | 'artist' | 'collab'
): T[] {
  if (filter === 'all') {
    return [...reels];
  }
  return reels.filter((reel) => reel.category === filter);
}

export function filterReleasesByYear<T extends { year: string }>(
  releases: readonly T[],
  yearFilter: 'all' | '2026' | '2025' | '2024' | 'earlier'
): T[] {
  if (yearFilter === 'all') {
    return [...releases];
  }
  if (yearFilter === 'earlier') {
    return releases.filter((release) => Number(release.year) < 2024);
  }
  return releases.filter((release) => release.year === yearFilter);
}

export const SUPPORT_LIMITS = {
  minUsd: 1,
  maxUsd: 100,
  supporterNameMax: 60,
  messageMax: 180,
  targetTitleMax: 120,
} as const;

export const SUPPORT_PRESET_AMOUNTS = [5, 10, 25, 50, 100] as const;

export interface SupportSubmissionPayload {
  amountUsd: number;
  supporterName: string;
  message: string;
}

export function validateSupportSubmission(
  input: SupportSubmissionPayload
): ValidationResult<SupportSubmissionPayload> {
  const amount = Math.trunc(Number(input.amountUsd));
  if (
    !Number.isFinite(amount) ||
    Number(input.amountUsd) !== amount ||
    amount < SUPPORT_LIMITS.minUsd ||
    amount > SUPPORT_LIMITS.maxUsd
  ) {
    return {
      ok: false,
      error: `Veuillez choisir un montant entier entre ${SUPPORT_LIMITS.minUsd} $ et ${SUPPORT_LIMITS.maxUsd} $.`,
    };
  }

  const rawName = input.supporterName.trim();
  const cleanName = (rawName.length > 0 ? rawName : 'Visiteur M48').slice(
    0,
    SUPPORT_LIMITS.supporterNameMax
  );
  const cleanMessage = input.message.trim();
  if (cleanMessage.length > SUPPORT_LIMITS.messageMax) {
    return {
      ok: false,
      error: `Le message doit contenir au maximum ${SUPPORT_LIMITS.messageMax} caractères.`,
    };
  }

  return {
    ok: true,
    value: {
      amountUsd: amount,
      supporterName: cleanName,
      message: cleanMessage,
    },
  };
}

export function computeSupportSummary(
  targets: Record<string, EngagementTargetDoc>
): { totalGems: number; totalUsd: number; totalSupporters: number } {
  let totalGems = 0;
  let totalUsd = 0;
  let totalSupporters = 0;
  for (const item of Object.values(targets)) {
    totalGems += Math.max(0, Math.trunc(item.gemsCount || 0));
    totalUsd += Math.max(0, Math.trunc(item.usdTotal || 0));
    totalSupporters += Math.max(0, Math.trunc(item.supportersCount || 0));
  }
  return { totalGems, totalUsd, totalSupporters };
}
