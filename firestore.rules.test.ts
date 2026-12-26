import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'node:fs';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';

const ADMIN_EMAIL = 'humaunrahi07@gmail.com';
const ADMIN_UID = 'owner_rahi_uid';
const OTHER_UID = 'other_user_uid';

export async function runAdminRulesTests(): Promise<void> {
  const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
    projectId: 'gen-lang-client-0860536662',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });

  try {
    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const adminDb = testEnv
      .authenticatedContext(ADMIN_UID, { email: ADMIN_EMAIL, email_verified: true })
      .firestore();
    const spoofedAdminDb = testEnv
      .authenticatedContext('spoof_uid', { email: ADMIN_EMAIL, email_verified: false })
      .firestore();
    const otherUserDb = testEnv
      .authenticatedContext(OTHER_UID, { email: 'attacker@gmail.com', email_verified: true })
      .firestore();

    // Positive: verified owner creates and reads own admin profile.
    await assertSucceeds(
      setDoc(doc(adminDb, 'admins', ADMIN_UID), {
        uid: ADMIN_UID,
        email: ADMIN_EMAIL,
        displayName: 'Md. Humaun Husen Rahi',
        role: 'owner',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    await assertSucceeds(getDoc(doc(adminDb, 'admins', ADMIN_UID)));

    // 1. Unauthenticated read
    await assertFails(getDoc(doc(unauthDb, 'admins', ADMIN_UID)));
    // 2. Wrong-email authenticated user
    await assertFails(getDoc(doc(otherUserDb, 'admins', ADMIN_UID)));
    await assertFails(
      setDoc(doc(otherUserDb, 'admins', OTHER_UID), {
        uid: OTHER_UID,
        email: 'attacker@gmail.com',
        displayName: 'Attacker',
        role: 'owner',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 3. Unverified email spoofing
    await assertFails(
      setDoc(doc(spoofedAdminDb, 'admins', 'spoof_uid'), {
        uid: 'spoof_uid',
        email: ADMIN_EMAIL,
        displayName: 'Spoofed',
        role: 'owner',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 4. Cross-UID write by admin
    await assertFails(
      setDoc(doc(adminDb, 'admins', OTHER_UID), {
        uid: OTHER_UID,
        email: ADMIN_EMAIL,
        displayName: 'Wrong Path',
        role: 'owner',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 5. Mismatched body UID
    await assertFails(
      setDoc(doc(adminDb, 'admins', ADMIN_UID), {
        uid: 'different_uid',
        email: ADMIN_EMAIL,
        displayName: 'Mismatch',
        role: 'owner',
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 6. Shadow field on create
    await assertFails(
      setDoc(doc(adminDb, 'admins', ADMIN_UID), {
        uid: ADMIN_UID,
        email: ADMIN_EMAIL,
        displayName: 'Rahi',
        role: 'owner',
        isSuperAdmin: true,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 7. Shadow field on update
    await assertFails(
      updateDoc(doc(adminDb, 'admins', ADMIN_UID), {
        displayName: 'Rahi',
        permissions: ['*'],
        lastLoginAt: serverTimestamp(),
      })
    );
    // 8. Role poisoning
    await assertFails(
      updateDoc(doc(adminDb, 'admins', ADMIN_UID), {
        role: 'superadmin',
        lastLoginAt: serverTimestamp(),
      })
    );
    // 9. Immutable email tamper
    await assertFails(
      updateDoc(doc(adminDb, 'admins', ADMIN_UID), {
        email: 'other@gmail.com',
        lastLoginAt: serverTimestamp(),
      })
    );
    // 10. Client-forged timestamp
    await assertFails(
      updateDoc(doc(adminDb, 'admins', ADMIN_UID), {
        displayName: 'Rahi',
        lastLoginAt: new Date('2020-01-01T00:00:00Z'),
      })
    );
    // 11. String overflow
    await assertFails(
      updateDoc(doc(adminDb, 'admins', ADMIN_UID), {
        displayName: 'x'.repeat(121),
        lastLoginAt: serverTimestamp(),
      })
    );
    // 12. Blanket list and delete
    await assertFails(getDocs(collection(adminDb, 'admins')));
    await assertFails(deleteDoc(doc(adminDb, 'admins', ADMIN_UID)));
  } finally {
    await testEnv.cleanup();
  }
}
