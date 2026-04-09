const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

export const isFirebaseConfigured = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.appId
].every(Boolean);

let firebaseAppPromise = null;
let firestorePromise = null;
let analyticsPromise = null;

async function getFirebaseApp() {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!firebaseAppPromise) {
    firebaseAppPromise = import("firebase/app").then(({ getApp, getApps, initializeApp }) =>
      getApps().length ? getApp() : initializeApp(firebaseConfig)
    );
  }

  return firebaseAppPromise;
}

async function getFirestoreInstance() {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!firestorePromise) {
    firestorePromise = Promise.all([getFirebaseApp(), import("firebase/firestore")]).then(
      ([app, firestoreModule]) =>
        app ? { app, firestore: firestoreModule.getFirestore(app), firestoreModule } : null
    );
  }

  return firestorePromise;
}

async function getAnalyticsInstance() {
  if (!isFirebaseConfigured || typeof window === "undefined") {
    return null;
  }

  if (!analyticsPromise) {
    analyticsPromise = Promise.all([getFirebaseApp(), import("firebase/analytics")])
      .then(async ([app, analyticsModule]) => {
        if (!app) {
          return null;
        }

        const supported = await analyticsModule.isSupported();
        return supported ? analyticsModule.getAnalytics(app) : null;
      })
      .catch(() => null);
  }

  return analyticsPromise;
}

export async function trackFirebaseEvent(eventName, params = {}) {
  const analytics = await getAnalyticsInstance();
  if (!analytics) {
    return false;
  }

  const analyticsModule = await import("firebase/analytics");
  analyticsModule.logEvent(analytics, eventName, params);
  return true;
}

export async function syncFirebaseUserSession(user) {
  const firebase = await getFirestoreInstance();
  if (!firebase || !user?.id) {
    return false;
  }

  const { firestore, firestoreModule } = firebase;
  await firestoreModule.setDoc(
    firestoreModule.doc(firestore, "sessions", String(user.id)),
    {
      userId: String(user.id),
      email: user.email ?? "",
      name: user.name ?? "",
      updatedAt: firestoreModule.serverTimestamp(),
      connectedVia: "sns-predictify"
    },
    { merge: true }
  );

  return true;
}

export async function syncFirebaseCartState(userId, cart = [], totals = {}) {
  const firebase = await getFirestoreInstance();
  if (!firebase || !userId) {
    return false;
  }

  const { firestore, firestoreModule } = firebase;
  await firestoreModule.setDoc(
    firestoreModule.doc(firestore, "carts", String(userId)),
    {
      userId: String(userId),
      itemCount: totals.itemCount ?? 0,
      subtotal: totals.subtotal ?? 0,
      savings: totals.savings ?? 0,
      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        price: item.price
      })),
      updatedAt: firestoreModule.serverTimestamp()
    },
    { merge: true }
  );

  return true;
}

export async function syncFirebaseSearch(userId, query, budgetProfile = {}) {
  const firebase = await getFirestoreInstance();
  if (!firebase || !userId || !query) {
    return false;
  }

  const { firestore, firestoreModule } = firebase;
  await firestoreModule.setDoc(
    firestoreModule.doc(firestore, "searches", `${String(userId)}-${Date.now()}`),
    {
      userId: String(userId),
      query,
      budgetMin: budgetProfile.min ?? 0,
      budgetMax: budgetProfile.max ?? 0,
      createdAt: firestoreModule.serverTimestamp()
    }
  );

  return true;
}

export async function syncFirebaseBehavior(userId, product, action) {
  const firebase = await getFirestoreInstance();
  if (!firebase || !userId || !product?.id) {
    return false;
  }

  const { firestore, firestoreModule } = firebase;
  await firestoreModule.setDoc(
    firestoreModule.doc(firestore, "events", `${String(userId)}-${String(product.id)}-${Date.now()}`),
    {
      userId: String(userId),
      productId: String(product.id),
      productName: product.name ?? "",
      category: product.category ?? "",
      action,
      createdAt: firestoreModule.serverTimestamp()
    }
  );

  return true;
}
