import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  BoardDoc,
  BoardMemberDoc,
  BoardTaskDoc,
  ColumnId,
  JoinedBoardRef,
  TaskCategory,
  TaskPriority,
} from '../types/board';
import {
  BOARD_LIMITS,
  DEFAULT_COLUMN_ORDER,
  generateBoardId,
  isValidFirestoreId,
  normalizeColumnOrder,
} from '../utils/boardLogic';
import { SEED_DEMO_TASKS } from '../data/showcaseData';

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'Collaborator').slice(
    0,
    BOARD_LIMITS.assigneeNameMax
  );
  const safeEmail = (user.email || 'user@example.com').slice(0, BOARD_LIMITS.emailMax);
  const safePhoto = (user.photoURL || '').slice(0, 500);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeName,
        email: safeEmail,
        photoURL: safePhoto,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeName,
        email: safeEmail,
        photoURL: safePhoto,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserJoinedBoards(uid: string): Promise<JoinedBoardRef[]> {
  const path = `users/${uid}/joinedBoards`;
  try {
    const q = query(
      collection(db, 'users', uid, 'joinedBoards'),
      orderBy('lastOpenedAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        boardId: String(data.boardId || d.id),
        title: String(data.title || 'Untitled Board'),
        role: data.role === 'owner' ? 'owner' : 'collaborator',
        joinedAt: data.joinedAt,
        lastOpenedAt: data.lastOpenedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createBoardWithTasks(
  user: User,
  title: string,
  subtitle: string,
  seedTasks?: readonly BoardTaskDoc[]
): Promise<string> {
  const boardId = generateBoardId('m48');
  const safeTitle = title.trim().slice(0, BOARD_LIMITS.boardTitleMax) || 'M48 Release Board';
  const safeSubtitle = subtitle.trim().slice(0, BOARD_LIMITS.boardSubtitleMax);
  const safeOwnerName = (user.displayName || user.email?.split('@')[0] || 'Studio Lead').slice(
    0,
    BOARD_LIMITS.assigneeNameMax
  );
  const safePhoto = (user.photoURL || '').slice(0, 500);

  const path = `boards/${boardId}`;
  try {
    const batch = writeBatch(db);
    const boardRef = doc(db, 'boards', boardId);
    const memberRef = doc(db, 'boards', boardId, 'members', user.uid);
    const joinedRef = doc(db, 'users', user.uid, 'joinedBoards', boardId);

    batch.set(boardRef, {
      title: safeTitle,
      subtitle: safeSubtitle,
      ownerId: user.uid,
      ownerName: safeOwnerName,
      columnOrder: [...DEFAULT_COLUMN_ORDER],
      shareEnabled: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(memberRef, {
      uid: user.uid,
      displayName: safeOwnerName,
      photoURL: safePhoto,
      role: 'owner',
      joinedAt: serverTimestamp(),
    });

    batch.set(joinedRef, {
      boardId,
      title: safeTitle,
      role: 'owner',
      joinedAt: serverTimestamp(),
      lastOpenedAt: serverTimestamp(),
    });

    const tasksToCreate = (seedTasks ?? SEED_DEMO_TASKS).slice(0, 10);
    tasksToCreate.forEach((task, idx) => {
      const taskId = `task-${idx + 1}-${Date.now().toString(36)}`;
      const taskRef = doc(db, 'boards', boardId, 'tasks', taskId);
      batch.set(taskRef, {
        title: task.title.slice(0, BOARD_LIMITS.taskTitleMax),
        description: task.description.slice(0, BOARD_LIMITS.taskDescriptionMax),
        status: task.status,
        priority: task.priority,
        category: task.category,
        assigneeName: (task.assigneeName || safeOwnerName).slice(0, BOARD_LIMITS.assigneeNameMax),
        assigneeUid: user.uid,
        order: task.order,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return boardId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function openOrJoinSharedBoard(
  boardId: string,
  user: User
): Promise<BoardDoc | null> {
  if (!isValidFirestoreId(boardId)) {
    return null;
  }
  const boardPath = `boards/${boardId}`;
  let boardSnap;
  try {
    boardSnap = await getDoc(doc(db, 'boards', boardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, boardPath);
  }

  if (!boardSnap.exists()) {
    return null;
  }

  const data = boardSnap.data();
  const isOwner = data.ownerId === user.uid;
  const safeName = (user.displayName || user.email?.split('@')[0] || 'Collaborator').slice(
    0,
    BOARD_LIMITS.assigneeNameMax
  );
  const safePhoto = (user.photoURL || '').slice(0, 500);

  const memberRef = doc(db, 'boards', boardId, 'members', user.uid);
  const joinedRef = doc(db, 'users', user.uid, 'joinedBoards', boardId);

  try {
    const memberSnap = await getDoc(memberRef);
    if (!memberSnap.exists()) {
      await setDoc(memberRef, {
        uid: user.uid,
        displayName: safeName,
        photoURL: safePhoto,
        role: isOwner ? 'owner' : 'collaborator',
        joinedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `boards/${boardId}/members/${user.uid}`);
  }

  try {
    const joinedSnap = await getDoc(joinedRef);
    if (!joinedSnap.exists()) {
      await setDoc(joinedRef, {
        boardId,
        title: String(data.title || 'Shared Board').slice(0, BOARD_LIMITS.boardTitleMax),
        role: isOwner ? 'owner' : 'collaborator',
        joinedAt: serverTimestamp(),
        lastOpenedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(joinedRef, {
        title: String(data.title || 'Shared Board').slice(0, BOARD_LIMITS.boardTitleMax),
        role: isOwner ? 'owner' : 'collaborator',
        lastOpenedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/joinedBoards/${boardId}`);
  }

  return {
    id: boardSnap.id,
    title: String(data.title || 'Untitled Board'),
    subtitle: String(data.subtitle || ''),
    ownerId: String(data.ownerId || ''),
    ownerName: String(data.ownerName || ''),
    columnOrder: normalizeColumnOrder(data.columnOrder as string[]),
    shareEnabled: Boolean(data.shareEnabled),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export function subscribeToBoard(
  boardId: string,
  callbacks: {
    onBoard: (board: BoardDoc | null) => void;
    onTasks: (tasks: BoardTaskDoc[]) => void;
    onMembers: (members: BoardMemberDoc[]) => void;
    onError: (err: Error) => void;
  }
): () => void {
  const boardRef = doc(db, 'boards', boardId);
  const tasksQuery = query(collection(db, 'boards', boardId, 'tasks'), limit(100));
  const membersQuery = query(collection(db, 'boards', boardId, 'members'), limit(50));

  const unsubBoard = onSnapshot(
    boardRef,
    (snap) => {
      if (!snap.exists()) {
        callbacks.onBoard(null);
        return;
      }
      const data = snap.data();
      callbacks.onBoard({
        id: snap.id,
        title: String(data.title || ''),
        subtitle: String(data.subtitle || ''),
        ownerId: String(data.ownerId || ''),
        ownerName: String(data.ownerName || ''),
        columnOrder: normalizeColumnOrder(data.columnOrder as string[]),
        shareEnabled: Boolean(data.shareEnabled),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, `boards/${boardId}`);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubTasks = onSnapshot(
    tasksQuery,
    (snap) => {
      const list: BoardTaskDoc[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title || ''),
          description: String(data.description || ''),
          status: (data.status as ColumnId) || 'todo',
          priority: (data.priority as TaskPriority) || 'medium',
          category: (data.category as TaskCategory) || 'General',
          assigneeName: String(data.assigneeName || ''),
          assigneeUid: String(data.assigneeUid || ''),
          order: typeof data.order === 'number' ? data.order : 1000,
          createdBy: String(data.createdBy || ''),
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      callbacks.onTasks(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `boards/${boardId}/tasks`);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  const unsubMembers = onSnapshot(
    membersQuery,
    (snap) => {
      const list: BoardMemberDoc[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: String(data.uid || d.id),
          displayName: String(data.displayName || 'Collaborator'),
          photoURL: String(data.photoURL || ''),
          role: data.role === 'owner' ? 'owner' : 'collaborator',
          joinedAt: data.joinedAt,
        };
      });
      callbacks.onMembers(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, `boards/${boardId}/members`);
      } catch (wrapped) {
        callbacks.onError(wrapped as Error);
      }
    }
  );

  return () => {
    unsubBoard();
    unsubTasks();
    unsubMembers();
  };
}

export async function updateBoardColumnOrder(
  boardId: string,
  columnOrder: ColumnId[]
): Promise<void> {
  const path = `boards/${boardId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId), {
      columnOrder: normalizeColumnOrder(columnOrder),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBoardSettings(
  boardId: string,
  updates: Partial<Pick<BoardDoc, 'title' | 'subtitle' | 'shareEnabled'>>
): Promise<void> {
  const path = `boards/${boardId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.title === 'string') {
    payload.title = updates.title.trim().slice(0, BOARD_LIMITS.boardTitleMax);
  }
  if (typeof updates.subtitle === 'string') {
    payload.subtitle = updates.subtitle.trim().slice(0, BOARD_LIMITS.boardSubtitleMax);
  }
  if (typeof updates.shareEnabled === 'boolean') {
    payload.shareEnabled = updates.shareEnabled;
  }
  try {
    await updateDoc(doc(db, 'boards', boardId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createBoardTask(
  boardId: string,
  uid: string,
  input: {
    title: string;
    description: string;
    status: ColumnId;
    priority: TaskPriority;
    category: TaskCategory;
    assigneeName: string;
    order: number;
  }
): Promise<string> {
  const taskId = `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await setDoc(doc(db, 'boards', boardId, 'tasks', taskId), {
      title: input.title.trim().slice(0, BOARD_LIMITS.taskTitleMax),
      description: input.description.trim().slice(0, BOARD_LIMITS.taskDescriptionMax),
      status: input.status,
      priority: input.priority,
      category: input.category,
      assigneeName: input.assigneeName.trim().slice(0, BOARD_LIMITS.assigneeNameMax),
      assigneeUid: uid,
      order: input.order,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return taskId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function moveBoardTask(
  boardId: string,
  taskId: string,
  status: ColumnId,
  order: number
): Promise<void> {
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId, 'tasks', taskId), {
      status,
      order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBoardTaskDetails(
  boardId: string,
  taskId: string,
  updates: {
    title: string;
    description: string;
    status: ColumnId;
    priority: TaskPriority;
    category: TaskCategory;
    assigneeName: string;
    order: number;
  }
): Promise<void> {
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId, 'tasks', taskId), {
      title: updates.title.trim().slice(0, BOARD_LIMITS.taskTitleMax),
      description: updates.description.trim().slice(0, BOARD_LIMITS.taskDescriptionMax),
      status: updates.status,
      priority: updates.priority,
      category: updates.category,
      assigneeName: updates.assigneeName.trim().slice(0, BOARD_LIMITS.assigneeNameMax),
      order: updates.order,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBoardTask(boardId: string, taskId: string): Promise<void> {
  const path = `boards/${boardId}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'boards', boardId, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveUserReleaseAlert(uid: string, email: string): Promise<void> {
  const alertId = `alert-${Date.now().toString(36)}`;
  const path = `users/${uid}/alerts/${alertId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'alerts', alertId), {
      email: email.trim().slice(0, BOARD_LIMITS.emailMax),
      consentAccepted: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
