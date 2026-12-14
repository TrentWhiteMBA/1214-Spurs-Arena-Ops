import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  Auth,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDoc,
  getDocFromServer,
  onSnapshot,
  setDoc,
  updateDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '../firebase-applet-config.json';
import { OpsTask, SeasonGame } from './spursPulseTypesAndData';

export interface ShiftBriefDoc {
  weekLabel: string;
  eventSummary: string;
  mod: string;
  notes: string;
}

export interface OpsSharedState {
  tasks: OpsTask[];
  shiftBrief: ShiftBriefDoc | null;
  games: SeasonGame[];
  updatedAt: number;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const resolvedFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseAppletConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseAppletConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || firebaseAppletConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseAppletConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseAppletConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseAppletConfig.appId,
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID || firebaseAppletConfig.firestoreDatabaseId,
};

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let connectionTested = false;

export function getOpsFirebaseApp(): FirebaseApp | null {
  if (!resolvedFirebaseConfig.apiKey || !resolvedFirebaseConfig.projectId) return null;
  if (appInstance) return appInstance;
  appInstance = getApps().length ? getApps()[0] : initializeApp(resolvedFirebaseConfig);
  return appInstance;
}

export function getOpsAuth(): Auth | null {
  const app = getOpsFirebaseApp();
  if (!app) return null;
  if (!authInstance) {
    authInstance = getAuth(app);
  }
  return authInstance;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getOpsAuth();
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  const db = getOpsFirestore();
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function getOpsFirestore(): Firestore | null {
  const app = getOpsFirebaseApp();
  if (!app) return null;
  if (dbInstance) return dbInstance;

  const databaseId = resolvedFirebaseConfig.firestoreDatabaseId;

  try {
    dbInstance = databaseId
      ? initializeFirestore(
          app,
          { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) },
          databaseId
        )
      : initializeFirestore(app, {
          localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
        });
  } catch {
    dbInstance = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  }

  if (!connectionTested) {
    connectionTested = true;
    void testConnection();
  }

  return dbInstance;
}

export async function ensureCrewAccessProfile(user: User): Promise<void> {
  const db = getOpsFirestore();
  if (!db || !user.emailVerified) return;

  const crewPath = `crew_members/${user.uid}`;
  const crewRef = doc(db, 'crew_members', user.uid);
  const safeName = (user.displayName || user.email?.split('@')[0] || 'CREW').slice(0, 80);

  try {
    const existingSnap = await getDoc(crewRef);
    if (!existingSnap.exists()) {
      await setDoc(crewRef, {
        ownerId: user.uid,
        displayName: safeName,
        role: 'CREW',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(crewRef, {
        displayName: safeName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, crewPath);
  }
}

export function subscribeOpsAuth(
  onAuthChange: (state: { authReady: boolean; user: User | null }) => void
): () => void {
  const auth = getOpsAuth();
  if (!auth) {
    onAuthChange({ authReady: true, user: null });
    return () => {};
  }
  return onAuthStateChanged(auth, user => {
    onAuthChange({ authReady: true, user });
  });
}

export async function signInOpsWithGoogle(): Promise<User | null> {
  const auth = getOpsAuth();
  if (!auth) return null;
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  if (cred.user) {
    await ensureCrewAccessProfile(cred.user);
  }
  return cred.user;
}

export async function signOutOps(): Promise<void> {
  const auth = getOpsAuth();
  if (!auth) return;
  await signOut(auth);
}

function sanitizeBriefForFirestore(brief: ShiftBriefDoc | null): ShiftBriefDoc | null {
  if (!brief) return null;
  return {
    weekLabel: String(brief.weekLabel || 'WEEKLY OPS BRIEF').slice(0, 200),
    eventSummary: String(brief.eventSummary || 'Ops Schedule Imported').slice(0, 1000),
    mod: String(brief.mod || 'TBD').slice(0, 200),
    notes: String(brief.notes || '').slice(0, 8000),
  };
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v !== undefined) out[k] = v;
  });
  return out as T;
}

function sanitizeSharedPayload(payload: OpsSharedState, uid: string) {
  return {
    tasks: Array.isArray(payload.tasks)
      ? payload.tasks.slice(0, 300).map(t => stripUndefined({ ...t }))
      : [],
    shiftBrief: sanitizeBriefForFirestore(payload.shiftBrief),
    games: Array.isArray(payload.games)
      ? payload.games.slice(0, 200).map(g => stripUndefined({ ...g }))
      : [],
    updatedAt: typeof payload.updatedAt === 'number' && payload.updatedAt > 0 ? payload.updatedAt : Date.now(),
    updatedBy: uid,
    syncedAt: serverTimestamp(),
  };
}

export function subscribeOpsSharedState(
  onRemoteUpdate: (data: OpsSharedState) => void,
  onSyncError?: (error: Error) => void
): (() => void) | null {
  const db = getOpsFirestore();
  const auth = getOpsAuth();
  if (!db || !auth?.currentUser || !auth.currentUser.emailVerified) return null;

  const boardPath = 'spurs_ops_pulse/live_board';
  const ref = doc(db, 'spurs_ops_pulse', 'live_board');
  return onSnapshot(
    ref,
    snap => {
      if (!snap.exists()) return;
      const raw = snap.data() as Partial<OpsSharedState>;
      onRemoteUpdate({
        tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
        shiftBrief: raw.shiftBrief ?? null,
        games: Array.isArray(raw.games) ? raw.games : [],
        updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
      });
    },
    err => {
      try {
        handleFirestoreError(err, OperationType.GET, boardPath);
      } catch (wrapped) {
        if (onSyncError && wrapped instanceof Error) {
          onSyncError(wrapped);
        }
      }
    }
  );
}

export async function publishOpsSharedState(
  payload: OpsSharedState,
  options?: { tasksOnly?: boolean }
): Promise<void> {
  const db = getOpsFirestore();
  const auth = getOpsAuth();
  const currentUser = auth?.currentUser;
  if (!db || !currentUser || !currentUser.emailVerified) return;

  const boardPath = 'spurs_ops_pulse/live_board';
  const ref = doc(db, 'spurs_ops_pulse', 'live_board');
  const sanitized = sanitizeSharedPayload(payload, currentUser.uid);

  try {
    if (options?.tasksOnly) {
      await updateDoc(ref, {
        tasks: sanitized.tasks,
        updatedAt: sanitized.updatedAt,
        updatedBy: sanitized.updatedBy,
        syncedAt: sanitized.syncedAt,
      });
    } else {
      await setDoc(ref, sanitized, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, boardPath);
  }
}
