import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile as updateFirebaseAuthProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  getAuthErrorCode,
  getFriendlyAuthError,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import { usePrefs } from './PreferencesContext';
import {
  Agent,
  AppNotification,
  AppRoute,
  Conversation,
  ListingPlan,
  ListingPlanId,
  PendingAction,
  Property,
  Review,
  SavedPaymentMethod,
  SupportTicket,
  TransactionRecord,
  UserProfile,
} from '../types/rise';
import {
  SEED_AGENTS,
  SEED_CONVERSATIONS,
  SEED_NOTIFICATIONS,
  SEED_PROPERTIES,
  SEED_REVIEWS,
} from '../data/riseSeed';
import {
  getPlanById,
  inferCurrencyFromCountry,
  inferPlanFromFee,
  LISTING_PLANS,
} from '../data/countries';

const LOCAL_PREFS_KEY = 'rise_local_prefs_v2';
const PENDING_ACTION_KEY = 'diyar_pending_action_v1';
const ACTIVE_PLAN_KEY_PREFIX = 'diyar_active_plan_v1_';
export const OWNER_ADMIN_EMAIL = 'hichame.moha88@gmail.com';

function readStoredPendingAction(): PendingAction | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_ACTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingAction;
    if (parsed && typeof parsed.type === 'string') return parsed;
  } catch {
    // ignore
  }
  return null;
}

function writeStoredPendingAction(action: PendingAction | null) {
  try {
    if (action) window.sessionStorage.setItem(PENDING_ACTION_KEY, JSON.stringify(action));
    else window.sessionStorage.removeItem(PENDING_ACTION_KEY);
  } catch {
    // ignore
  }
}

function extractPlanIdFromTransaction(tx: { propertyId: string; periodLabel?: string }): ListingPlanId | null {
  if (tx.propertyId === 'plan_starter') return 'starter';
  if (tx.propertyId === 'plan_pro') return 'pro';
  if (tx.propertyId === 'plan_premium') return 'premium';
  return null;
}

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: string;
}

interface RiseContextValue {
  authReady: boolean;
  user: UserProfile | null;
  isAdmin: boolean;
  hasSeenOnboarding: boolean;
  properties: Property[];
  agents: Agent[];
  favorites: string[];
  reviews: Review[];
  conversations: Conversation[];
  notifications: AppNotification[];
  paymentMethods: SavedPaymentMethod[];
  transactions: TransactionRecord[];
  searchHistory: string[];
  supportTickets: SupportTicket[];
  route: AppRoute;
  setRoute: (route: AppRoute) => void;
  selectedPropertyId: string | null;
  openProperty: (id: string) => void;
  closeProperty: () => void;
  editingPropertyId: string | null;
  preferredListingPlanId: ListingPlanId | null;
  startEditListing: (id: string | null, planId?: ListingPlanId) => void;
  activePlan: ListingPlan | null;
  activatePlan: (
    planId: ListingPlanId,
    paymentLabel?: string,
    opts?: { navigateToAddListing?: boolean }
  ) => Promise<boolean>;
  pendingAction: PendingAction | null;
  requestAuthWithIntent: (action: PendingAction, targetRoute?: 'register' | 'sign-in' | 'auth-choice') => void;
  clearPendingAction: () => void;
  consumePendingAction: (overrideUid?: string) => Promise<void>;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  initialSearchCity: string;
  openSearchForCity: (city: string) => void;
  initialSearchType: string;
  openSearchForType: (type: string) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  unreadNotifications: number;
  unreadMessages: number;
  isOnline: boolean;
  // Real Firebase Auth actions
  completeOnboarding: () => void;
  signInEmail: (email: string, password: string) => Promise<AuthActionResult>;
  registerEmail: (fullName: string, email: string, password: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  resendVerificationEmail: () => Promise<AuthActionResult>;
  refreshVerificationStatus: () => Promise<boolean>;
  signInGoogle: () => Promise<AuthActionResult>;
  adminSignInEmail: (email: string, password: string) => Promise<AuthActionResult>;
  adminSignInGoogle: () => Promise<AuthActionResult>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<AuthActionResult>;
  // App data actions
  toggleFavorite: (propertyId: string) => Promise<void>;
  addReview: (propertyId: string, rating: number, comment: string) => Promise<AuthActionResult>;
  saveListing: (
    data: Omit<Property, 'id' | 'ratingAvg' | 'reviewCount' | 'createdAt' | 'ownerId' | 'agentId'>,
    editId?: string | null
  ) => Promise<Property>;
  deleteListing: (id: string) => Promise<void>;
  openOrCreateChatWithAgent: (agentId: string, propertyId?: string) => Promise<void>;
  sendMessage: (conversationId: string, body: string) => Promise<void>;
  deleteAllChats: () => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  addPaymentMethod: (
    method: Omit<SavedPaymentMethod, 'id' | 'stripeTokenId' | 'isDefault'>
  ) => Promise<SavedPaymentMethod>;
  removePaymentMethod: (id: string) => Promise<void>;
  recordTransaction: (
    tx: Omit<TransactionRecord, 'id' | 'reference' | 'createdAt' | 'status'>
  ) => Promise<TransactionRecord>;
  pushSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  submitSupportTicket: (subject: string, email: string, message: string) => Promise<SupportTicket>;
}

const RiseContext = createContext<RiseContextValue | null>(null);

export const RiseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = usePrefs();
  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const ensureProfileInFlightRef = useRef<Map<string, Promise<UserProfile>>>(new Map());
  const pendingRegisterNameRef = useRef<string | null>(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('rise_seen_onboarding') === '1';
    } catch {
      return false;
    }
  });

  const [dbListings, setDbListings] = useState<Property[]>([]);
  const [dbReviews, setDbReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>(SEED_CONVERSATIONS);
  const [notifications, setNotifications] = useState<AppNotification[]>(SEED_NOTIFICATIONS);
  const [paymentMethods, setPaymentMethods] = useState<SavedPaymentMethod[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { searchHistory?: string[] };
        if (Array.isArray(parsed.searchHistory)) return parsed.searchHistory;
      }
    } catch {
      // ignore
    }
    return ['Algiers', 'Oran', 'Hydra'];
  });

  const [route, setRoute] = useState<AppRoute>('splash');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [preferredListingPlanId, setPreferredListingPlanId] = useState<ListingPlanId | null>(null);
  const [explicitPlanId, setExplicitPlanId] = useState<ListingPlanId | null>(null);
  const [pendingAction, setPendingActionState] = useState<PendingAction | null>(() =>
    readStoredPendingAction()
  );
  const pendingActionRef = useRef<PendingAction | null>(pendingAction);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    SEED_CONVERSATIONS[0]?.id || null
  );
  const [initialSearchCity, setInitialSearchCity] = useState<string>('all');
  const [initialSearchType, setInitialSearchType] = useState<string>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const setPendingAction = useCallback((action: PendingAction | null) => {
    pendingActionRef.current = action;
    setPendingActionState(action);
    writeStoredPendingAction(action);
  }, []);

  const clearPendingAction = useCallback(() => {
    setPendingAction(null);
  }, [setPendingAction]);

  // Save search history locally
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify({ searchHistory }));
    } catch {
      // ignore
    }
  }, [searchHistory]);

  // Network listener + startup Firestore connection test
  useEffect(() => {
    testConnection();
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  // Ensure /users/{uid} doc exists in Firestore (deduplicated to avoid create/update race)
  const ensureProfileDoc = async (fbUser: User, explicitFullName?: string): Promise<UserProfile> => {
    const existingPromise = ensureProfileInFlightRef.current.get(fbUser.uid);
    if (existingPromise) {
      const resolved = await existingPromise;
      if (explicitFullName && explicitFullName.trim() && resolved.fullName !== explicitFullName.trim()) {
        const cleanName = explicitFullName.trim().slice(0, 120);
        try {
          await updateDoc(doc(db, 'users', fbUser.uid), {
            fullName: cleanName,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // ignore secondary displayName sync failure
        }
        return { ...resolved, fullName: cleanName };
      }
      return resolved;
    }

    const work = (async (): Promise<UserProfile> => {
      const path = `users/${fbUser.uid}`;
      const ref = doc(db, 'users', fbUser.uid);
      const provider: 'google' | 'email' = fbUser.providerData.some(
        (p) => p.providerId === 'google.com'
      )
        ? 'google'
        : 'email';

      const chosenName = (
        explicitFullName ||
        pendingRegisterNameRef.current ||
        fbUser.displayName ||
        (fbUser.email || 'member')
          .split('@')[0]
          .replace(/[._-]/g, ' ')
          .replace(/\b\w/g, (l) => l.toUpperCase())
      )
        .trim()
        .slice(0, 120) || 'Member';

      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const d = snap.data();
          return {
            id: fbUser.uid,
            email: String(d.email || fbUser.email || ''),
            fullName: String(d.fullName || chosenName),
            avatarUrl: fbUser.photoURL || null,
            phone: String(d.phone || ''),
            bio: String(d.bio || ''),
            role:
              d.role === 'seller' || d.role === 'agent' || d.role === 'buyer'
                ? d.role
                : 'buyer',
            suspended: Boolean(d.suspended),
            locationLabel: String(d.locationLabel || 'Alger, Algérie'),
            locationLat: Number(d.locationLat ?? 36.7538),
            locationLng: Number(d.locationLng ?? 3.0588),
            preferredTypes: Array.isArray(d.preferredTypes) ? d.preferredTypes : ['apartment', 'villa'],
            onboardingCompleted: Boolean(d.onboardingCompleted),
            provider,
            emailVerified: fbUser.emailVerified,
            createdAt: tsToIso(d.createdAt),
          };
        }

        await setDoc(ref, {
          uid: fbUser.uid,
          email: (fbUser.email || 'member@diyar.io').slice(0, 254),
          fullName: chosenName,
          phone: '',
          bio: '',
          locationLabel: 'Alger, Algérie',
          locationLat: 36.7538,
          locationLng: 3.0588,
          preferredTypes: ['apartment', 'villa'],
          onboardingCompleted: provider === 'google',
          provider,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        return {
          id: fbUser.uid,
          email: fbUser.email || '',
          fullName: chosenName,
          avatarUrl: fbUser.photoURL || null,
          phone: '',
          bio: '',
          role: 'buyer',
          locationLabel: 'Alger, Algérie',
          locationLat: 36.7538,
          locationLng: 3.0588,
          preferredTypes: ['apartment', 'villa'],
          onboardingCompleted: provider === 'google',
          provider,
          emailVerified: fbUser.emailVerified,
          createdAt: new Date().toISOString(),
        };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    })();

    ensureProfileInFlightRef.current.set(fbUser.uid, work);
    try {
      return await work;
    } finally {
      ensureProfileInFlightRef.current.delete(fbUser.uid);
    }
  };

  // Helper: verify if a Firebase user is an authorized Admin (and auto-claim owner record)
  const checkAndSyncAdminStatus = async (fbUser: User): Promise<boolean> => {
    const isOwnerEmail =
      (fbUser.email || '').trim().toLowerCase() === OWNER_ADMIN_EMAIL &&
      fbUser.emailVerified;
    try {
      const adminRef = doc(db, 'admins', fbUser.uid);
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) {
        setIsAdmin(true);
        return true;
      }
      if (isOwnerEmail) {
        try {
          await setDoc(adminRef, {
            uid: fbUser.uid,
            email: (fbUser.email || OWNER_ADMIN_EMAIL).slice(0, 254),
            createdAt: serverTimestamp(),
          });
        } catch {
          // Owner email is still authorized directly by Firestore rules
        }
        setIsAdmin(true);
        return true;
      }
    } catch {
      if (isOwnerEmail) {
        setIsAdmin(true);
        return true;
      }
    }
    setIsAdmin(false);
    return false;
  };

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const [prof, adminFlag] = await Promise.all([
            ensureProfileDoc(fbUser),
            checkAndSyncAdminStatus(fbUser),
          ]);
          setUser(prof);
          try {
            const cachedPlan = window.localStorage.getItem(ACTIVE_PLAN_KEY_PREFIX + fbUser.uid);
            if (cachedPlan === 'starter' || cachedPlan === 'pro' || cachedPlan === 'premium') {
              setExplicitPlanId(cachedPlan);
            }
          } catch {
            // ignore
          }
          setRoute((prev) => {
            if (prev === 'admin-login') {
              return adminFlag ? 'admin' : 'admin-login';
            }
            if (prev === 'admin' && !adminFlag) {
              return 'admin-login';
            }
            if (prev === 'register' || prev === 'verify-otp' || prev === 'profile-setup') {
              return prev;
            }
            if (!prof.onboardingCompleted && prof.provider === 'email' && prev !== 'home') {
              return 'profile-setup';
            }
            if (prev === 'splash' || prev === 'onboarding' || prev === 'auth-choice' || prev === 'sign-in') {
              return 'home';
            }
            return prev;
          });
        } catch (err) {
          console.error('Failed to initialize profile:', err);
          const ownerFallback =
            (fbUser.email || '').trim().toLowerCase() === OWNER_ADMIN_EMAIL &&
            fbUser.emailVerified;
          setIsAdmin(ownerFallback);
          setUser({
            id: fbUser.uid,
            email: fbUser.email || '',
            fullName: fbUser.displayName || 'Member',
            avatarUrl: fbUser.photoURL || null,
            phone: '',
            bio: '',
            role: 'buyer',
            locationLabel: 'Alger, Algérie',
            locationLat: 36.7538,
            locationLng: 3.0588,
            preferredTypes: ['apartment', 'villa'],
            onboardingCompleted: true,
            provider: 'email',
            emailVerified: fbUser.emailVerified,
            createdAt: new Date().toISOString(),
          });
        }
      } else {
        setUser(null);
        setIsAdmin(false);
        setExplicitPlanId(null);
        setFavorites([]);
        setPaymentMethods([]);
        setTransactions([]);
        setSupportTickets([]);
        setRoute((prev) => {
          if (
            ['splash', 'onboarding', 'auth-choice', 'sign-in', 'register', 'verify-otp', 'admin-login'].includes(prev)
          ) {
            return prev;
          }
          return 'splash';
        });
      }
      setAuthReady(true);
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load public active listings & reviews once ready
  useEffect(() => {
    if (!authReady) return;
    const loadPublicCatalog = async () => {
      try {
        const lq = query(collection(db, 'listings'), where('status', '==', 'active'), limit(50));
        const lSnap = await getDocs(lq);
        const rows: Property[] = lSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            ownerId: String(x.ownerId),
            agentId: String(x.agentId || 'ag-1'),
            title: String(x.title),
            description: String(x.description),
            propertyType: x.propertyType,
            listingCategory: x.listingCategory,
            price: Number(x.price),
            currency: inferCurrencyFromCountry(String(x.country || 'Algeria')),
            pricePeriod: x.pricePeriod,
            address: String(x.address),
            city: String(x.city),
            country: String(x.country),
            lat: Number(x.lat),
            lng: Number(x.lng),
            bedrooms: Number(x.bedrooms),
            bathrooms: Number(x.bathrooms),
            areaSqm: Number(x.areaSqm),
            status: x.status,
            isFeatured: inferPlanFromFee(Number(x.serviceFee)).featured,
            planId: inferPlanFromFee(Number(x.serviceFee)).id,
            ratingAvg: 5,
            reviewCount: 0,
            serviceFee: Number(x.serviceFee || 1500),
            amenities: Array.isArray(x.amenities) ? x.amenities : [],
            images: Array.isArray(x.images) ? x.images : [],
            nearby: [
              { name: 'Transport / Tramway', distance: '0.6 km' },
              { name: 'Local Market', distance: '0.4 km' },
            ],
            createdAt: tsToIso(x.createdAt),
          };
        });
        setDbListings(rows);
      } catch (err) {
        console.warn('Public listings load skipped:', err);
      }

      try {
        const rSnap = await getDocs(query(collection(db, 'reviews'), limit(100)));
        const rRows: Review[] = rSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            propertyId: String(x.propertyId),
            userId: String(x.userId),
            userName: String(x.userName),
            rating: Number(x.rating),
            comment: String(x.comment),
            createdAt: tsToIso(x.createdAt),
          };
        });
        setDbReviews(rRows);
      } catch (err) {
        console.warn('Public reviews load skipped:', err);
      }
    };
    loadPublicCatalog();
  }, [authReady]);

  // User-scoped Firestore listeners & data loads
  const uid = firebaseUser?.uid || null;
  useEffect(() => {
    if (!authReady || !uid) return;

    // Live sync for Favorites
    const favPath = `users/${uid}/favorites`;
    const unsubFav = onSnapshot(
      query(collection(db, favPath), limit(100)),
      (snap) => {
        setFavorites(snap.docs.map((d) => d.id));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, favPath);
      }
    );

    const loadUserCollections = async () => {
      try {
        // User's own listings (including drafts / sold)
        const myListingsSnap = await getDocs(
          query(collection(db, 'listings'), where('ownerId', '==', uid), limit(50))
        );
        const myRows: Property[] = myListingsSnap.docs.map((d) => {
          const x = d.data();
          return {
            id: d.id,
            ownerId: String(x.ownerId),
            agentId: String(x.agentId || 'ag-1'),
            title: String(x.title),
            description: String(x.description),
            propertyType: x.propertyType,
            listingCategory: x.listingCategory,
            price: Number(x.price),
            currency: inferCurrencyFromCountry(String(x.country || 'Algeria')),
            pricePeriod: x.pricePeriod,
            address: String(x.address),
            city: String(x.city),
            country: String(x.country),
            lat: Number(x.lat),
            lng: Number(x.lng),
            bedrooms: Number(x.bedrooms),
            bathrooms: Number(x.bathrooms),
            areaSqm: Number(x.areaSqm),
            status: x.status,
            isFeatured: inferPlanFromFee(Number(x.serviceFee)).featured,
            planId: inferPlanFromFee(Number(x.serviceFee)).id,
            ratingAvg: 5,
            reviewCount: 0,
            serviceFee: Number(x.serviceFee || 1500),
            amenities: Array.isArray(x.amenities) ? x.amenities : [],
            images: Array.isArray(x.images) ? x.images : [],
            nearby: [{ name: 'Local Market', distance: '0.4 km' }],
            createdAt: tsToIso(x.createdAt),
          };
        });
        setDbListings((prev) => {
          const byId = new Map<string, Property>();
          prev.forEach((p) => byId.set(p.id, p));
          myRows.forEach((p) => byId.set(p.id, p));
          return Array.from(byId.values());
        });
      } catch (err) {
        console.warn('Own listings load error:', err);
      }

      try {
        const pmSnap = await getDocs(
          query(collection(db, 'users', uid, 'paymentMethods'), limit(20))
        );
        setPaymentMethods(
          pmSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              brand: String(x.brand),
              last4: String(x.last4),
              expMonth: Number(x.expMonth),
              expYear: Number(x.expYear),
              isDefault: Boolean(x.isDefault),
              stripeTokenId: String(x.stripeTokenId),
            };
          })
        );
      } catch (err) {
        console.warn('Payment methods load error:', err);
      }

      try {
        const txSnap = await getDocs(
          query(collection(db, 'transactions'), where('userId', '==', uid), limit(50))
        );
        setTransactions(
          txSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              reference: String(x.reference),
              propertyId: String(x.propertyId),
              propertyTitle: String(x.propertyTitle),
              propertyImage: SEED_PROPERTIES[0].images[0],
              ownerName: String(x.ownerName),
              paymentLabel: String(x.paymentLabel),
              periodLabel: String(x.periodLabel),
              promoCode: x.promoCode ? String(x.promoCode) : null,
              subtotal: Number(x.subtotal),
              discount: Number(x.discount),
              serviceFee: Number(x.serviceFee),
              total: Number(x.total),
              status: x.status === 'pending' ? 'pending' : 'completed',
              createdAt: tsToIso(x.createdAt),
            };
          })
        );
      } catch (err) {
        console.warn('Transactions load error:', err);
      }

      try {
        const nSnap = await getDocs(
          query(collection(db, 'users', uid, 'notifications'), limit(50))
        );
        if (!nSnap.empty) {
          setNotifications(
            nSnap.docs.map((d) => {
              const x = d.data();
              return {
                id: d.id,
                category: x.category,
                title: String(x.title),
                body: String(x.body),
                isRead: Boolean(x.isRead),
                createdAt: tsToIso(x.createdAt),
              };
            })
          );
        }
      } catch (err) {
        console.warn('Notifications load error:', err);
      }

      try {
        const tSnap = await getDocs(
          query(collection(db, 'supportTickets'), where('userId', '==', uid), limit(30))
        );
        setSupportTickets(
          tSnap.docs.map((d) => {
            const x = d.data();
            return {
              id: d.id,
              subject: String(x.subject),
              email: String(x.email),
              message: String(x.message),
              status: x.status === 'resolved' ? 'resolved' : 'open',
              createdAt: tsToIso(x.createdAt),
            };
          })
        );
      } catch (err) {
        console.warn('Support tickets load error:', err);
      }

      try {
        const cSnap = await getDocs(
          query(collection(db, 'conversations'), where('userId', '==', uid), limit(30))
        );
        if (!cSnap.empty) {
          const loaded: Conversation[] = await Promise.all(
            cSnap.docs.map(async (cDoc) => {
              const cd = cDoc.data();
              const mSnap = await getDocs(
                query(collection(db, 'conversations', cDoc.id, 'messages'), limit(80))
              );
              return {
                id: cDoc.id,
                agentId: String(cd.agentId),
                propertyId: cd.propertyId ? String(cd.propertyId) : undefined,
                lastMessageAt: tsToIso(cd.lastMessageAt),
                messages: mSnap.docs
                  .map((m) => {
                    const md = m.data();
                    return {
                      id: m.id,
                      conversationId: cDoc.id,
                      senderId: md.senderRole === 'user' ? 'me' : String(cd.agentId),
                      body: String(md.body),
                      isRead: Boolean(md.isRead),
                      createdAt: tsToIso(md.createdAt),
                    };
                  })
                  .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
              };
            })
          );
          setConversations(loaded);
          setActiveConversationId((prev) => prev || loaded[0]?.id || null);
        }
      } catch (err) {
        console.warn('Conversations load error:', err);
      }
    };

    loadUserCollections();
    return () => {
      unsubFav();
    };
  }, [authReady, uid]);

  // Combined catalog: live Firestore listings first, then 60 curated architectural estates
  const properties = useMemo(() => {
    const ids = new Set(dbListings.map((p) => p.id));
    return [...dbListings, ...SEED_PROPERTIES.filter((p) => !ids.has(p.id))];
  }, [dbListings]);

  const reviews = useMemo(() => {
    const ids = new Set(dbReviews.map((r) => r.id));
    return [...dbReviews, ...SEED_REVIEWS.filter((r) => !ids.has(r.id))];
  }, [dbReviews]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3400);
  };

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const unreadMessages = useMemo(
    () =>
      conversations.reduce(
        (acc, c) => acc + c.messages.filter((m) => m.senderId !== 'me' && !m.isRead).length,
        0
      ),
    [conversations]
  );

  const completeOnboarding = () => {
    setHasSeenOnboarding(true);
    try {
      window.localStorage.setItem('rise_seen_onboarding', '1');
    } catch {
      // ignore
    }
    setRoute('auth-choice');
  };

  const signInEmail = async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      showToast(
        langRef.current === 'ar'
          ? 'تم تسجيل الدخول بنجاح.'
          : langRef.current === 'fr'
          ? 'Connexion réussie.'
          : 'Signed in successfully.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const registerEmail = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<AuthActionResult> => {
    const cleanName = fullName.trim().slice(0, 120);
    pendingRegisterNameRef.current = cleanName;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        await updateFirebaseAuthProfile(cred.user, { displayName: cleanName });
      } catch (profErr) {
        console.warn('Display name sync skipped:', profErr);
      }

      // Deduplicated profile creation — avoids race with onAuthStateChanged
      try {
        const prof = await ensureProfileDoc(cred.user, cleanName);
        setUser(prof);
      } catch (dbErr) {
        console.warn('Profile creation fallback used:', dbErr);
        setUser({
          id: cred.user.uid,
          email: cred.user.email || email.trim(),
          fullName: cleanName,
          avatarUrl: null,
          phone: '',
          bio: '',
          role: 'buyer',
          locationLabel: 'Alger, Algérie',
          locationLat: 36.7538,
          locationLng: 3.0588,
          preferredTypes: ['apartment', 'villa'],
          onboardingCompleted: false,
          provider: 'email',
          emailVerified: cred.user.emailVerified,
          createdAt: new Date().toISOString(),
        });
      }

      try {
        await sendEmailVerification(cred.user);
      } catch (verErr) {
        console.warn('Verification email send skipped:', verErr);
      }

      setRoute('verify-otp');
      showToast(
        langRef.current === 'ar'
          ? 'تم إنشاء الحساب! تحقق من بريدك الإلكتروني.'
          : langRef.current === 'fr'
          ? 'Compte créé ! Vérifiez votre boîte e-mail.'
          : 'Account created! Please check your inbox.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    } finally {
      pendingRegisterNameRef.current = null;
    }
  };

  const sendPasswordReset = async (email: string): Promise<AuthActionResult> => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const resendVerificationEmail = async (): Promise<AuthActionResult> => {
    if (!auth.currentUser) {
      return {
        ok: false,
        error:
          langRef.current === 'ar'
            ? 'يرجى تسجيل الدخول أولاً.'
            : langRef.current === 'fr'
            ? 'Veuillez vous connecter d’abord.'
            : 'Please sign in first.',
      };
    }
    try {
      await sendEmailVerification(auth.currentUser);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      await reload(auth.currentUser);
      const verified = auth.currentUser.emailVerified;
      setUser((prev) => (prev ? { ...prev, emailVerified: verified } : prev));
      return verified;
    } catch (err) {
      console.warn('Could not refresh verification status:', err);
      return Boolean(auth.currentUser.emailVerified);
    }
  };

  const signInGoogle = async (): Promise<AuthActionResult> => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast(
        langRef.current === 'ar'
          ? 'تم تسجيل الدخول باستخدام Google.'
          : langRef.current === 'fr'
          ? 'Connecté avec Google.'
          : 'Signed in with Google.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const adminSignInEmail = async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const allowed = await checkAndSyncAdminStatus(cred.user);
      if (!allowed) {
        return {
          ok: false,
          code: 'admin/unauthorized',
          error:
            langRef.current === 'ar'
              ? 'هذا الحساب ليس لديه صلاحية المسؤول. استخدم بريد المسؤول المعتمد.'
              : langRef.current === 'fr'
              ? 'Ce compte n’a pas les droits administrateur. Utilisez votre e-mail admin autorisé.'
              : 'This account does not have administrator privileges. Sign in with an authorized admin email.',
        };
      }
      setRoute('admin');
      showToast(
        langRef.current === 'ar'
          ? 'مرحباً بك في لوحة التحكم.'
          : langRef.current === 'fr'
          ? 'Bienvenue dans l’espace administrateur.'
          : 'Welcome to the Admin Console.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const adminSignInGoogle = async (): Promise<AuthActionResult> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const allowed = await checkAndSyncAdminStatus(cred.user);
      if (!allowed) {
        return {
          ok: false,
          code: 'admin/unauthorized',
          error:
            langRef.current === 'ar'
              ? 'هذا الحساب ليس لديه صلاحية المسؤول.'
              : langRef.current === 'fr'
              ? 'Ce compte Google n’a pas les droits administrateur.'
              : 'This Google account does not have administrator privileges.',
        };
      }
      setRoute('admin');
      showToast(
        langRef.current === 'ar'
          ? 'مرحباً بك في لوحة التحكم.'
          : langRef.current === 'fr'
          ? 'Bienvenue dans l’espace administrateur.'
          : 'Welcome to the Admin Console.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    if (!user || !auth.currentUser) return;
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));

    try {
      const ref = doc(db, 'users', user.id);
      const safePatch: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (patch.fullName !== undefined) safePatch.fullName = patch.fullName.slice(0, 120);
      if (patch.phone !== undefined) safePatch.phone = patch.phone.slice(0, 40);
      if (patch.bio !== undefined) safePatch.bio = patch.bio.slice(0, 500);
      if (patch.locationLabel !== undefined) safePatch.locationLabel = patch.locationLabel.slice(0, 120);
      if (patch.locationLat !== undefined) safePatch.locationLat = patch.locationLat;
      if (patch.locationLng !== undefined) safePatch.locationLng = patch.locationLng;
      if (patch.preferredTypes !== undefined) safePatch.preferredTypes = patch.preferredTypes.slice(0, 6);
      if (patch.onboardingCompleted !== undefined) safePatch.onboardingCompleted = patch.onboardingCompleted;

      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, safePatch);
      } else {
        await setDoc(ref, {
          uid: user.id,
          email: (user.email || auth.currentUser.email || 'member@diyar.io').slice(0, 254),
          fullName: (patch.fullName || user.fullName || 'Member').slice(0, 120),
          phone: (patch.phone ?? user.phone ?? '').slice(0, 40),
          bio: (patch.bio ?? user.bio ?? '').slice(0, 500),
          locationLabel: (patch.locationLabel ?? user.locationLabel ?? 'Alger, Algérie').slice(0, 120),
          locationLat: patch.locationLat ?? user.locationLat ?? 36.7538,
          locationLng: patch.locationLng ?? user.locationLng ?? 3.0588,
          preferredTypes: (patch.preferredTypes ?? user.preferredTypes ?? ['apartment', 'villa']).slice(0, 6),
          onboardingCompleted: patch.onboardingCompleted ?? user.onboardingCompleted ?? true,
          provider: user.provider,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      if (patch.fullName) {
        await updateFirebaseAuthProfile(auth.currentUser, { displayName: patch.fullName });
      }
    } catch (error) {
      console.warn('Profile sync warning:', error);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    setSelectedPropertyId(null);
    setEditingPropertyId(null);
    setPreferredListingPlanId(null);
    setExplicitPlanId(null);
    clearPendingAction();
    setRoute('splash');
  };

  const deleteAccount = async (): Promise<AuthActionResult> => {
    if (!auth.currentUser) return { ok: false, error: 'Not signed in.' };
    try {
      const targetUid = auth.currentUser.uid;
      await deleteDoc(doc(db, 'users', targetUid));
      await deleteUser(auth.currentUser);
      setSelectedPropertyId(null);
      setRoute('splash');
      showToast(
        langRef.current === 'ar'
          ? 'تم حذف الحساب نهائياً.'
          : langRef.current === 'fr'
          ? 'Compte supprimé définitivement.'
          : 'Account deleted permanently.'
      );
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        code: getAuthErrorCode(err),
        error: getFriendlyAuthError(err, langRef.current),
      };
    }
  };

  const toggleFavorite = async (propertyId: string) => {
    if (!uid) {
      requestAuthWithIntent({ type: 'favorite', propertyId }, 'register');
      return;
    }
    const safePropId = sanitizeId(propertyId);
    const exists = favorites.includes(safePropId);
    // Optimistic update
    setFavorites((prev) =>
      exists ? prev.filter((id) => id !== safePropId) : [safePropId, ...prev]
    );
    const path = `users/${uid}/favorites/${safePropId}`;
    try {
      if (exists) {
        await deleteDoc(doc(db, 'users', uid, 'favorites', safePropId));
      } else {
        await setDoc(doc(db, 'users', uid, 'favorites', safePropId), {
          propertyId: safePropId,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      setFavorites((prev) =>
        exists ? [safePropId, ...prev] : prev.filter((id) => id !== safePropId)
      );
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const addReview = async (
    propertyId: string,
    rating: number,
    comment: string
  ): Promise<AuthActionResult> => {
    if (!uid || !user) return { ok: false, error: 'Please sign in to submit a review.' };
    const safePropId = sanitizeId(propertyId);
    const revId = `${safePropId}_${uid}`;
    if (reviews.some((r) => r.id === revId)) {
      return { ok: false, error: 'You have already reviewed this residence.' };
    }
    const path = `reviews/${revId}`;
    try {
      await setDoc(doc(db, 'reviews', revId), {
        propertyId: safePropId,
        userId: uid,
        userName: user.fullName.slice(0, 120),
        rating: Math.round(rating),
        comment: comment.trim().slice(0, 600),
        createdAt: serverTimestamp(),
      });
      setDbReviews((prev) => [
        {
          id: revId,
          propertyId: safePropId,
          userId: uid,
          userName: user.fullName,
          rating: Math.round(rating),
          comment: comment.trim(),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      return { ok: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const saveListing = async (
    data: Omit<Property, 'id' | 'ratingAvg' | 'reviewCount' | 'createdAt' | 'ownerId' | 'agentId'>,
    editId?: string | null
  ): Promise<Property> => {
    if (!uid) throw new Error('Must be signed in to manage listings.');
    const docId = editId ? sanitizeId(editId) : `prop_u_${Date.now()}`;
    const path = `listings/${docId}`;
    // Filter out base64 blobs so Firestore docs strictly obey size bounds
    const safeImages = data.images
      .filter((u) => !u.startsWith('data:') && u.length <= 1024)
      .slice(0, 8);
    const finalImages =
      safeImages.length > 0
        ? safeImages
        : ['/src/assets/images/dz_hydra_villa_1798060090965.jpg'];

    const payload = {
      ownerId: uid,
      agentId: 'ag-1',
      title: data.title.trim().slice(0, 80),
      description: data.description.trim().slice(0, 2000),
      propertyType: data.propertyType,
      listingCategory: data.listingCategory,
      price: Number(data.price),
      pricePeriod: data.pricePeriod,
      address: data.address.trim().slice(0, 180),
      city: data.city.trim().slice(0, 80),
      country: data.country.trim().slice(0, 80),
      lat: Number(data.lat),
      lng: Number(data.lng),
      bedrooms: Math.round(Number(data.bedrooms)),
      bathrooms: Math.round(Number(data.bathrooms)),
      areaSqm: Math.round(Number(data.areaSqm)),
      status: data.status,
      serviceFee: Number(data.serviceFee),
      amenities: data.amenities.slice(0, 12),
      images: finalImages,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editId) {
        const { ownerId: _o, agentId: _a, ...updateFields } = payload;
        void _o;
        void _a;
        await updateDoc(doc(db, 'listings', docId), updateFields);
      } else {
        await setDoc(doc(db, 'listings', docId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      const created: Property = {
        ...data,
        currency: data.currency || inferCurrencyFromCountry(data.country),
        planId: data.planId || inferPlanFromFee(data.serviceFee).id,
        images: data.images.length ? data.images : finalImages,
        id: docId,
        ownerId: uid,
        agentId: 'ag-1',
        ratingAvg: 5,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
      };
      setDbListings((prev) => [created, ...prev.filter((p) => p.id !== docId)]);
      return created;
    } catch (error) {
      handleFirestoreError(error, editId ? OperationType.UPDATE : OperationType.CREATE, path);
    }
  };

  const deleteListing = async (id: string) => {
    const path = `listings/${id}`;
    try {
      await deleteDoc(doc(db, 'listings', id));
      setDbListings((prev) => prev.filter((p) => p.id !== id));
      showToast('Listing removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const openOrCreateChatWithAgent = async (agentId: string, propertyId?: string) => {
    if (!uid) {
      requestAuthWithIntent(
        propertyId
          ? { type: 'open-property', propertyId }
          : { type: 'explore-map' },
        'register'
      );
      return;
    }
    const existing = conversations.find((c) => c.agentId === agentId);
    if (existing) {
      setActiveConversationId(existing.id);
      setSelectedPropertyId(null);
      setRoute('messages');
      return;
    }
    const convoId = `convo_${uid.slice(0, 12)}_${sanitizeId(agentId)}`;
    const path = `conversations/${convoId}`;
    try {
      await setDoc(doc(db, 'conversations', convoId), {
        userId: uid,
        agentId,
        ...(propertyId ? { propertyId: sanitizeId(propertyId) } : {}),
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      const created: Conversation = {
        id: convoId,
        agentId,
        propertyId,
        lastMessageAt: new Date().toISOString(),
        messages: [],
      };
      setConversations((prev) => [created, ...prev]);
      setActiveConversationId(convoId);
      setSelectedPropertyId(null);
      setRoute('messages');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const sendMessage = async (conversationId: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed || !uid) return;
    const msgId = `msg_${Date.now()}`;
    const now = new Date().toISOString();

    // Update UI immediately
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              lastMessageAt: now,
              messages: [
                ...c.messages,
                { id: msgId, conversationId, senderId: 'me', body: trimmed, isRead: true, createdAt: now },
              ],
            }
          : c
      )
    );

    // Ensure seeded conversation exists in Firestore before adding message
    if (conversationId.startsWith('convo-')) return;

    const path = `conversations/${conversationId}/messages/${msgId}`;
    try {
      await setDoc(doc(db, 'conversations', conversationId, 'messages', msgId), {
        senderId: uid,
        senderRole: 'user',
        body: trimmed.slice(0, 1500),
        isRead: true,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'conversations', conversationId), {
        lastMessageAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const deleteAllChats = async () => {
    for (const c of conversations) {
      if (!c.id.startsWith('convo-')) {
        try {
          await deleteDoc(doc(db, 'conversations', c.id));
        } catch (err) {
          console.warn('Delete convo skipped:', err);
        }
      }
    }
    setConversations([]);
    setActiveConversationId(null);
    showToast('All conversations cleared.');
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (!uid) return;
    for (const n of notifications) {
      if (!n.isRead && !n.id.startsWith('n-')) {
        try {
          await updateDoc(doc(db, 'users', uid, 'notifications', n.id), { isRead: true });
        } catch {
          // ignore
        }
      }
    }
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    if (!uid || id.startsWith('n-')) return;
    try {
      await updateDoc(doc(db, 'users', uid, 'notifications', id), { isRead: true });
    } catch {
      // ignore
    }
  };

  const addPaymentMethod = async (
    method: Omit<SavedPaymentMethod, 'id' | 'stripeTokenId' | 'isDefault'>
  ): Promise<SavedPaymentMethod> => {
    if (!uid) throw new Error('Must be signed in.');
    const id = `pm_${Date.now()}`;
    const created: SavedPaymentMethod = {
      ...method,
      id,
      stripeTokenId: `pm_test_${method.last4}_${Date.now().toString().slice(-4)}`,
      isDefault: paymentMethods.length === 0,
    };
    const path = `users/${uid}/paymentMethods/${id}`;
    try {
      await setDoc(doc(db, 'users', uid, 'paymentMethods', id), {
        brand: created.brand,
        last4: created.last4,
        expMonth: created.expMonth,
        expYear: created.expYear,
        stripeTokenId: created.stripeTokenId,
        isDefault: created.isDefault,
        createdAt: serverTimestamp(),
      });
      setPaymentMethods((prev) => [created, ...prev]);
      showToast(`${method.brand} •••• ${method.last4} saved.`);
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const removePaymentMethod = async (id: string) => {
    if (!uid) return;
    const path = `users/${uid}/paymentMethods/${id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'paymentMethods', id));
      setPaymentMethods((prev) => prev.filter((pm) => pm.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const recordTransaction = async (
    tx: Omit<TransactionRecord, 'id' | 'reference' | 'createdAt' | 'status'>
  ): Promise<TransactionRecord> => {
    if (!uid) throw new Error('Must be signed in.');
    const id = `tx_${Date.now()}`;
    const reference = `DIYAR-${Math.floor(10000 + Math.random() * 89999)}`;
    const path = `transactions/${id}`;
    try {
      await setDoc(doc(db, 'transactions', id), {
        userId: uid,
        reference,
        propertyId: tx.propertyId,
        propertyTitle: tx.propertyTitle.slice(0, 140),
        ownerName: tx.ownerName.slice(0, 120),
        paymentLabel: tx.paymentLabel.slice(0, 80),
        periodLabel: tx.periodLabel.slice(0, 80),
        ...(tx.promoCode ? { promoCode: tx.promoCode.slice(0, 32) } : {}),
        subtotal: Number(tx.subtotal),
        discount: Number(tx.discount),
        serviceFee: Number(tx.serviceFee),
        total: Number(tx.total),
        status: 'completed',
        createdAt: serverTimestamp(),
      });
      const created: TransactionRecord = {
        ...tx,
        id,
        reference,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      setTransactions((prev) => [created, ...prev]);

      const nId = `notif_${Date.now()}`;
      await setDoc(doc(db, 'users', uid, 'notifications', nId), {
        category: 'booking',
        title: `Transaction confirmée (${reference})`,
        body: `${tx.propertyTitle} — ${tx.periodLabel}.`,
        isRead: false,
        createdAt: serverTimestamp(),
      });
      setNotifications((prev) => [
        {
          id: nId,
          category: 'booking',
          title: `Transaction confirmée (${reference})`,
          body: `${tx.propertyTitle} — ${tx.periodLabel}.`,
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const pushSearchHistory = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setSearchHistory((prev) =>
      [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  };

  const clearSearchHistory = () => setSearchHistory([]);

  const submitSupportTicket = async (
    subject: string,
    email: string,
    message: string
  ): Promise<SupportTicket> => {
    if (!uid) throw new Error('Must be signed in.');
    const id = `tkt_${Date.now()}`;
    const path = `supportTickets/${id}`;
    try {
      await setDoc(doc(db, 'supportTickets', id), {
        userId: uid,
        subject: subject.trim().slice(0, 140),
        email: email.trim().slice(0, 254),
        message: message.trim().slice(0, 2000),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      const ticket: SupportTicket = {
        id,
        subject: subject.trim(),
        email: email.trim(),
        message: message.trim(),
        status: 'open',
        createdAt: new Date().toISOString(),
      };
      setSupportTickets((prev) => [ticket, ...prev]);
      showToast('Support ticket saved.');
      return ticket;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  // Compute the user's real active plan from Firestore plan transactions, explicit selection, or highest listing tier
  const activePlan = useMemo<ListingPlan | null>(() => {
    if (!uid) return null;
    const planTxs = [...transactions]
      .filter((tx) => extractPlanIdFromTransaction(tx) !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (planTxs.length > 0) {
      const txPlanId = extractPlanIdFromTransaction(planTxs[0]);
      if (txPlanId) return getPlanById(txPlanId);
    }
    if (explicitPlanId) {
      return getPlanById(explicitPlanId);
    }
    const myListings = dbListings.filter((p) => p.ownerId === uid);
    if (myListings.length > 0) {
      return myListings
        .map((p) => inferPlanFromFee(p.serviceFee))
        .reduce((best, cur) => (cur.priceDzd > best.priceDzd ? cur : best), LISTING_PLANS[0]);
    }
    return null;
  }, [uid, transactions, explicitPlanId, dbListings]);

  const requestAuthWithIntent = useCallback(
    (action: PendingAction, targetRoute: 'register' | 'sign-in' | 'auth-choice' = 'register') => {
      setPendingAction(action);
      setRoute(targetRoute);
    },
    [setPendingAction]
  );

  const activatePlan = useCallback(
    async (
      planId: ListingPlanId,
      paymentLabel = 'CIB / Edahabia (Test)',
      opts?: { navigateToAddListing?: boolean }
    ): Promise<boolean> => {
      const targetUid = auth.currentUser?.uid || uid;
      if (!targetUid) {
        requestAuthWithIntent({ type: 'select-plan', planId }, 'register');
        return false;
      }
      const plan = getPlanById(planId);
      setExplicitPlanId(plan.id);
      setPreferredListingPlanId(plan.id);
      try {
        window.localStorage.setItem(ACTIVE_PLAN_KEY_PREFIX + targetUid, plan.id);
      } catch {
        // ignore
      }

      try {
        const txId = `tx_plan_${Date.now()}`;
        const reference = `DIYAR-${Math.floor(10000 + Math.random() * 89999)}`;
        const periodLabel = `${plan.nameFr} (${plan.durationDays}d · ${plan.priceDzd} DA)`;
        await setDoc(doc(db, 'transactions', txId), {
          userId: targetUid,
          reference,
          propertyId: `plan_${plan.id}`,
          propertyTitle: `Forfait ${plan.nameFr}`,
          ownerName: 'Diyar Platform',
          paymentLabel: paymentLabel.slice(0, 80),
          periodLabel: periodLabel.slice(0, 80),
          subtotal: plan.priceDzd,
          discount: 0,
          serviceFee: 0,
          total: plan.priceDzd,
          status: 'completed',
          createdAt: serverTimestamp(),
        });

        const newTx: TransactionRecord = {
          id: txId,
          reference,
          propertyId: `plan_${plan.id}`,
          propertyTitle: `Forfait ${plan.nameFr}`,
          propertyImage: SEED_PROPERTIES[0].images[0],
          ownerName: 'Diyar Platform',
          paymentLabel,
          periodLabel,
          promoCode: null,
          subtotal: plan.priceDzd,
          discount: 0,
          serviceFee: 0,
          total: plan.priceDzd,
          status: 'completed',
          createdAt: new Date().toISOString(),
        };
        setTransactions((prev) => [newTx, ...prev]);

        const nId = `notif_plan_${Date.now()}`;
        await setDoc(doc(db, 'users', targetUid, 'notifications', nId), {
          category: 'promo',
          title: `${plan.nameFr} activé (${plan.priceDzd} DA)`,
          body: `Votre forfait ${plan.nameFr} (${plan.durationDays} jours, ${plan.maxPhotos} photos max) est prêt.`,
          isRead: false,
          createdAt: serverTimestamp(),
        });
        setNotifications((prev) => [
          {
            id: nId,
            category: 'promo',
            title: `${plan.nameFr} activé (${plan.priceDzd} DA)`,
            body: `Votre forfait ${plan.nameFr} (${plan.durationDays} jours, ${plan.maxPhotos} photos max) est prêt.`,
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
        showToast(`${plan.nameFr} (${plan.priceDzd.toLocaleString('fr-FR')} DA) activated!`);
      } catch (err) {
        console.warn('Plan activation Firestore write warning:', err);
        showToast(`${plan.nameFr} selected.`);
      }

      if (opts?.navigateToAddListing) {
        setEditingPropertyId(null);
        setRoute('add-listing');
      }
      return true;
    },
    [uid, requestAuthWithIntent]
  );

  const consumePendingAction = useCallback(
    async (overrideUid?: string) => {
      const action = pendingActionRef.current;
      const targetUid = overrideUid || auth.currentUser?.uid || uid;
      if (!action || !targetUid) return;

      clearPendingAction();

      if (action.type === 'select-plan') {
        await activatePlan(action.planId, 'CIB / Edahabia (Test)', {
          navigateToAddListing: true,
        });
        return;
      }

      if (action.type === 'start-listing') {
        setEditingPropertyId(null);
        if (action.planId) setPreferredListingPlanId(action.planId);
        setRoute('add-listing');
        return;
      }

      if (action.type === 'open-property') {
        setRoute('home');
        setSelectedPropertyId(action.propertyId);
        return;
      }

      if (action.type === 'favorite') {
        const safePropId = sanitizeId(action.propertyId);
        setFavorites((prev) => (prev.includes(safePropId) ? prev : [safePropId, ...prev]));
        try {
          await setDoc(doc(db, 'users', targetUid, 'favorites', safePropId), {
            propertyId: safePropId,
            createdAt: serverTimestamp(),
          });
        } catch {
          // ignore
        }
        setRoute('favorites');
        showToast('Property saved to your favorites.');
        return;
      }

      if (action.type === 'explore-map') {
        setRoute('search');
      }
    },
    [uid, clearPendingAction, activatePlan]
  );

  // Automatically execute pending intent when a returning/Google user logs in and onboarding is complete
  useEffect(() => {
    if (!authReady || !uid || !user || !user.onboardingCompleted) return;
    if (!pendingActionRef.current) return;
    if (route === 'verify-otp' || route === 'profile-setup' || route === 'register') return;
    consumePendingAction(uid);
  }, [authReady, uid, user, route, consumePendingAction]);

  const openProperty = (id: string) => {
    if (!uid) {
      requestAuthWithIntent({ type: 'open-property', propertyId: id }, 'sign-in');
      return;
    }
    setSelectedPropertyId(id);
  };
  const closeProperty = () => setSelectedPropertyId(null);
  const startEditListing = (id: string | null, planId?: ListingPlanId) => {
    if (!uid) {
      requestAuthWithIntent(
        planId ? { type: 'select-plan', planId } : { type: 'start-listing' },
        'register'
      );
      return;
    }
    setEditingPropertyId(id);
    setPreferredListingPlanId(planId || activePlan?.id || null);
    setRoute('add-listing');
  };
  const openSearchForCity = (city: string) => {
    setInitialSearchCity(city);
    setInitialSearchType('all');
    setRoute('search');
  };
  const openSearchForType = (type: string) => {
    setInitialSearchType(type);
    setInitialSearchCity('all');
    setRoute('search');
  };

  return (
    <RiseContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        hasSeenOnboarding,
        properties,
        agents: SEED_AGENTS,
        favorites,
        reviews,
        conversations,
        notifications,
        paymentMethods,
        transactions,
        searchHistory,
        supportTickets,
        route,
        setRoute,
        selectedPropertyId,
        openProperty,
        closeProperty,
        editingPropertyId,
        preferredListingPlanId,
        startEditListing,
        activePlan,
        activatePlan,
        pendingAction,
        requestAuthWithIntent,
        clearPendingAction,
        consumePendingAction,
        activeConversationId,
        setActiveConversationId,
        initialSearchCity,
        openSearchForCity,
        initialSearchType,
        openSearchForType,
        toast,
        showToast,
        unreadNotifications,
        unreadMessages,
        isOnline,
        completeOnboarding,
        signInEmail,
        registerEmail,
        sendPasswordReset,
        resendVerificationEmail,
        refreshVerificationStatus,
        signInGoogle,
        adminSignInEmail,
        adminSignInGoogle,
        updateProfile,
        signOut,
        deleteAccount,
        toggleFavorite,
        addReview,
        saveListing,
        deleteListing,
        openOrCreateChatWithAgent,
        sendMessage,
        deleteAllChats,
        markAllNotificationsRead,
        markNotificationRead,
        addPaymentMethod,
        removePaymentMethod,
        recordTransaction,
        pushSearchHistory,
        clearSearchHistory,
        submitSupportTicket,
      }}
    >
      {children}
    </RiseContext.Provider>
  );
};

export function useRise() {
  const ctx = useContext(RiseContext);
  if (!ctx) throw new Error('useRise must be used inside RiseProvider');
  return ctx;
}
