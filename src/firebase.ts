import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  ClinicUnit,
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_SITE_CONTENT,
  GalleryPhoto,
  SiteContent,
} from './types/clinic';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const BOOTSTRAPPED_ADMIN_EMAIL = 'gustavolangue@outlook.com';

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function subscribeSiteContent(
  onData: (content: SiteContent, existsInDb: boolean) => void,
  onError?: (err: Error) => void
) {
  const path = 'site_content/main';
  return onSnapshot(
    doc(db, 'site_content', 'main'),
    (snapshot) => {
      if (snapshot.exists()) {
        const raw = snapshot.data();
        onData(
          {
            ...DEFAULT_SITE_CONTENT,
            clinicName: String(raw.clinicName ?? DEFAULT_SITE_CONTENT.clinicName),
            clinicTagline: String(raw.clinicTagline ?? DEFAULT_SITE_CONTENT.clinicTagline),
            heroTitle: String(raw.heroTitle ?? DEFAULT_SITE_CONTENT.heroTitle),
            heroSubtitle: String(raw.heroSubtitle ?? DEFAULT_SITE_CONTENT.heroSubtitle),
            heroHighlight1: String(raw.heroHighlight1 ?? DEFAULT_SITE_CONTENT.heroHighlight1),
            heroHighlight2: String(raw.heroHighlight2 ?? DEFAULT_SITE_CONTENT.heroHighlight2),
            heroHighlight3: String(raw.heroHighlight3 ?? DEFAULT_SITE_CONTENT.heroHighlight3),
            heroImageUrl: String(raw.heroImageUrl ?? DEFAULT_SITE_CONTENT.heroImageUrl),
            heroCtaText: String(raw.heroCtaText ?? DEFAULT_SITE_CONTENT.heroCtaText),
            treatmentSectionTitle: String(
              raw.treatmentSectionTitle ?? DEFAULT_SITE_CONTENT.treatmentSectionTitle
            ),
            treatmentDescription: String(
              raw.treatmentDescription ?? DEFAULT_SITE_CONTENT.treatmentDescription
            ),
            treatmentImageUrl: String(
              raw.treatmentImageUrl ?? DEFAULT_SITE_CONTENT.treatmentImageUrl
            ),
            treatmentStep1Title: String(
              raw.treatmentStep1Title ?? DEFAULT_SITE_CONTENT.treatmentStep1Title
            ),
            treatmentStep1Desc: String(
              raw.treatmentStep1Desc ?? DEFAULT_SITE_CONTENT.treatmentStep1Desc
            ),
            treatmentStep2Title: String(
              raw.treatmentStep2Title ?? DEFAULT_SITE_CONTENT.treatmentStep2Title
            ),
            treatmentStep2Desc: String(
              raw.treatmentStep2Desc ?? DEFAULT_SITE_CONTENT.treatmentStep2Desc
            ),
            treatmentStep3Title: String(
              raw.treatmentStep3Title ?? DEFAULT_SITE_CONTENT.treatmentStep3Title
            ),
            treatmentStep3Desc: String(
              raw.treatmentStep3Desc ?? DEFAULT_SITE_CONTENT.treatmentStep3Desc
            ),
            assistantSectionTitle: String(
              raw.assistantSectionTitle ?? DEFAULT_SITE_CONTENT.assistantSectionTitle
            ),
            assistantName: String(raw.assistantName ?? DEFAULT_SITE_CONTENT.assistantName),
            assistantRole: String(raw.assistantRole ?? DEFAULT_SITE_CONTENT.assistantRole),
            assistantBio: String(raw.assistantBio ?? DEFAULT_SITE_CONTENT.assistantBio),
            assistantImageUrl: String(
              raw.assistantImageUrl ?? DEFAULT_SITE_CONTENT.assistantImageUrl
            ),
            gallerySectionTitle: String(
              raw.gallerySectionTitle ?? DEFAULT_SITE_CONTENT.gallerySectionTitle
            ),
            gallerySectionSubtitle: String(
              raw.gallerySectionSubtitle ?? DEFAULT_SITE_CONTENT.gallerySectionSubtitle
            ),
            saltoUnitName: String(raw.saltoUnitName ?? DEFAULT_SITE_CONTENT.saltoUnitName),
            saltoAddress: String(raw.saltoAddress ?? DEFAULT_SITE_CONTENT.saltoAddress),
            saltoHours: String(raw.saltoHours ?? DEFAULT_SITE_CONTENT.saltoHours),
            spUnitName: String(raw.spUnitName ?? DEFAULT_SITE_CONTENT.spUnitName),
            spAddress: String(raw.spAddress ?? DEFAULT_SITE_CONTENT.spAddress),
            spHours: String(raw.spHours ?? DEFAULT_SITE_CONTENT.spHours),
            phone: String(raw.phone ?? DEFAULT_SITE_CONTENT.phone),
            whatsapp: String(raw.whatsapp ?? DEFAULT_SITE_CONTENT.whatsapp),
            email: String(raw.email ?? DEFAULT_SITE_CONTENT.email),
            cnpj: String(raw.cnpj ?? DEFAULT_SITE_CONTENT.cnpj),
          },
          true
        );
      } else {
        onData(DEFAULT_SITE_CONTENT, false);
      }
    },
    (error) => {
      if (onError) {
        onError(error);
      }
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch {
        // Keep public UI alive with defaults if offline/denied
      }
    }
  );
}

export function subscribeGalleryPhotos(
  onData: (photos: GalleryPhoto[], hasRemoteDocs: boolean) => void
) {
  const path = 'gallery_photos';
  const q = query(collection(db, 'gallery_photos'), where('isPublished', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_GALLERY_PHOTOS, false);
        return;
      }
      const items: GalleryPhoto[] = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            unit: (data.unit === 'saopaulo' ? 'saopaulo' : 'salto') as ClinicUnit,
            title: String(data.title ?? ''),
            caption: String(data.caption ?? ''),
            imageUrl: String(data.imageUrl ?? ''),
            sortOrder: Number(data.sortOrder ?? 0),
            isPublished: Boolean(data.isPublished ?? true),
          };
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);

      onData(items, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Fallback silently on public listener
      }
    }
  );
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const path = 'site_content/main';
  try {
    await setDoc(doc(db, 'site_content', 'main'), {
      ...content,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveGalleryPhoto(
  photo: Omit<GalleryPhoto, 'id' | 'isPublished'> & { id?: string }
): Promise<string> {
  const photoId =
    photo.id && /^[a-zA-Z0-9_-]+$/.test(photo.id)
      ? photo.id
      : `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const path = `gallery_photos/${photoId}`;

  try {
    const ref = doc(db, 'gallery_photos', photoId);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await setDoc(
        ref,
        {
          unit: photo.unit,
          title: photo.title,
          caption: photo.caption,
          imageUrl: photo.imageUrl,
          sortOrder: photo.sortOrder,
          isPublished: true,
          createdAt: existing.data().createdAt,
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
    } else {
      await setDoc(ref, {
        unit: photo.unit,
        title: photo.title,
        caption: photo.caption,
        imageUrl: photo.imageUrl,
        sortOrder: photo.sortOrder,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return photoId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeGalleryPhoto(photoId: string): Promise<void> {
  const path = `gallery_photos/${photoId}`;
  try {
    await deleteDoc(doc(db, 'gallery_photos', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedDefaultGalleryPhotos(): Promise<void> {
  const path = 'gallery_photos';
  try {
    const batch = writeBatch(db);
    for (const item of DEFAULT_GALLERY_PHOTOS) {
      batch.set(doc(db, 'gallery_photos', item.id), {
        unit: item.unit,
        title: item.title,
        caption: item.caption,
        imageUrl: item.imageUrl,
        sortOrder: item.sortOrder,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
