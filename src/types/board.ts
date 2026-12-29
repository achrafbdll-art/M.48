export type ColumnId = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskCategory = 'Audio' | 'Visuals' | 'Press' | 'Live' | 'General';

export type MemberRole = 'owner' | 'collaborator';

export interface BoardDoc {
  id: string;
  title: string;
  subtitle: string;
  ownerId: string;
  ownerName: string;
  columnOrder: ColumnId[];
  shareEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BoardMemberDoc {
  uid: string;
  displayName: string;
  photoURL: string;
  role: MemberRole;
  joinedAt?: unknown;
}

export interface BoardTaskDoc {
  id: string;
  title: string;
  description: string;
  status: ColumnId;
  priority: TaskPriority;
  category: TaskCategory;
  assigneeName: string;
  assigneeUid: string;
  order: number;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JoinedBoardRef {
  boardId: string;
  title: string;
  role: MemberRole;
  joinedAt?: unknown;
  lastOpenedAt?: unknown;
}

export interface BoardFilterState {
  search: string;
  priority: TaskPriority | 'all';
  category: TaskCategory | 'all';
  onlyMine: boolean;
  currentUid?: string | null;
  currentUserName?: string | null;
}

export interface ReleaseItem {
  id: string;
  title: string;
  type: 'Single' | 'EP';
  year: string;
  feat?: string;
  explicit?: boolean;
  coverUrl?: string;
  bpm: number;
  keySignature: string;
  durationLabel: string;
  accentNote: string;
  spotifyAlbumId?: string;
  spotifyTrackId?: string;
  spotifyUrl: string;
  youtubeVideoId?: string;
  audioPreviewUrl?: string;
  fallbackAudioUrl?: string;
}

export interface ClipItem {
  id: string;
  title: string;
  kicker: string;
  duration: string;
  director: string;
  youtubeVideoId: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  synopsis: string;
}

export type ReelFilter = 'all' | 'artist' | 'collab';

export interface InstagramReelItem {
  id: string;
  by: string;
  caption: string;
  url: string;
  category: 'artist' | 'collab';
  trackRef: string;
  durationLabel: string;
}

export type EngagementTargetType = 'section' | 'clip' | 'release' | 'reel';

export interface SupportTargetRef {
  targetId: string;
  targetType: EngagementTargetType;
  title: string;
}

export interface EngagementTargetDoc {
  targetId: string;
  targetType: EngagementTargetType;
  title: string;
  gemsCount: number;
  usdTotal: number;
  supportersCount: number;
  updatedAt?: unknown;
}

export interface SupportEntryDoc {
  id: string;
  targetId: string;
  targetType: EngagementTargetType;
  targetTitle: string;
  kind: 'gem' | 'usd';
  amountUsd: number;
  gemDelta: number;
  supporterName: string;
  message: string;
  senderUid: string;
  createdAt?: unknown;
}
