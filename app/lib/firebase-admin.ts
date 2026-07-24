import { initializeApp, getApps, cert, getApp } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";

function initFirebaseAdmin() {
  if (!getApps().length) {
    try {
      const rawKey = process.env.FIREBASE_PRIVATE_KEY;
      const privateKey = rawKey 
        ? rawKey.replace(/\\n/g, "\n").replace(/^"(.*)"$/, '$1')
        : undefined;

      if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !privateKey) {
        console.warn("⚠️ Firebase Admin environment variables are missing. Initialization skipped.");
        return null;
      }
      
      console.log(`📡 Initializing Firebase Admin for project: ${process.env.FIREBASE_PROJECT_ID}`);
      const app = initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: privateKey,
        }),
      });
      console.log("✅ Firebase initialization success.");
      return app;
    } catch (error) {
      console.error("❌ Firebase admin initialization error:", error);
      return null;
    }
  }
  return getApp();
}

// Ensure the Firestore instance is never null at runtime by resolving it dynamically on access
export const db = new Proxy({} as Firestore, {
  get(target, prop, receiver) {
    if (!getApps().length) {
      initFirebaseAdmin();
    }
    if (!getApps().length) {
      throw new Error("Firestore database failed to initialize. Firebase Admin is not initialized.");
    }
    const firestoreInstance = getFirestore();
    if (!firestoreInstance) {
      throw new Error("Firestore initialization failed.");
    }
    // Log Firestore initialization success once
    return Reflect.get(firestoreInstance, prop, receiver);
  }
});

export const auth = new Proxy({} as Auth, {
  get(target, prop, receiver) {
    if (!getApps().length) {
      initFirebaseAdmin();
    }
    if (!getApps().length) {
      throw new Error("Firebase Auth failed to initialize. Firebase Admin is not initialized.");
    }
    const authInstance = getAuth();
    if (!authInstance) {
      throw new Error("Firebase Auth initialization failed.");
    }
    return Reflect.get(authInstance, prop, receiver);
  }
});
