import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Edit3,
  Eye,
  EyeOff,
  LifeBuoy,
  Loader2,
  Lock,
  LogOut,
  MessageSquareWarning,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  ShieldOff,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { OWNER_ADMIN_EMAIL, useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';
import { formatCurrencyAmount } from '../../data/countries';
import {
  AdminMember,
  Property,
  PropertyStatus,
  Review,
  SupportTicket,
  TransactionRecord,
} from '../../types/rise';
import { BrandLogo } from '../ui/BrandLogo';
import { LangSwitcher, ThemeToggleButton } from '../ui/PrefsControls';

const GoogleMark: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

interface AdminUserRow {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  locationLabel: string;
  role: 'buyer' | 'seller' | 'agent';
  suspended: boolean;
  provider: 'email' | 'google';
  onboardingCompleted: boolean;
  createdAt: string;
}

type AdminTab = 'users' | 'listings' | 'transactions' | 'support' | 'admins';

export const AdminLoginView: React.FC = () => {
  const { setRoute, user, isAdmin, adminSignInEmail, adminSignInGoogle, signOut } = useRise();
  const { lang, t, isRtl } = usePrefs();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [email, setEmail] = useState(OWNER_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState<'none' | 'email' | 'google'>('none');
  const [error, setError] = useState<string | null>(null);

  const copy = useMemo(
    () =>
      lang === 'ar'
        ? {
            badge: 'بوابة الإدارة المحمية',
            title: 'دخول المسؤولين',
            subtitle:
              'أدخل بريدك الإلكتروني الخاص بالإدارة وكلمة المرور للتحكم في المستخدمين، العقارات، الباقات والمدفوعات.',
            ownerHint: 'حساب المالك المعتمد:',
            signInBtn: 'الدخول إلى لوحة الإدارة',
            googleBtn: 'المتابعة بحساب Google للمسؤول',
            switchAccount: 'تسجيل الخروج واستخدام حساب آخر',
            signedInDenied:
              'أنت مسجل الدخول حالياً بحساب عادي ليس لديه صلاحية الإدارة.',
            backApp: 'العودة للتطبيق',
            securityNote:
              'الحماية مفعّلة على مستوى قاعدة البيانات (Firestore RBAC) — لا تُخزّن كلمات مرور الإدارة داخل التطبيق.',
            pwPlaceholder: 'كلمة مرور حساب الإدارة',
          }
        : lang === 'fr'
        ? {
            badge: 'Portail administrateur sécurisé',
            title: 'Connexion Admin',
            subtitle:
              'Saisissez votre e-mail administrateur et votre mot de passe pour gérer les utilisateurs, annonces, forfaits et paiements.',
            ownerHint: 'Compte propriétaire autorisé :',
            signInBtn: 'Accéder au panneau Admin',
            googleBtn: 'Continuer avec Google (Admin)',
            switchAccount: 'Se déconnecter et changer de compte',
            signedInDenied:
              'Vous êtes connecté avec un compte standard qui ne dispose pas des droits administrateur.',
            backApp: 'Retour à l’application',
            securityNote:
              'Accès protégé par les règles serveur Firestore (RBAC) — aucun mot de passe n’est stocké dans le code.',
            pwPlaceholder: 'Mot de passe administrateur',
          }
        : {
            badge: 'Protected Admin Portal',
            title: 'Admin Sign In',
            subtitle:
              'Enter your dedicated administrator email and password to manage users, listings, plans, transactions, and support.',
            ownerHint: 'Authorized owner account:',
            signInBtn: 'Enter Admin Console',
            googleBtn: 'Continue with Google (Admin)',
            switchAccount: 'Sign out and switch account',
            signedInDenied:
              'You are currently signed in with a regular account that does not have admin privileges.',
            backApp: 'Back to App',
            securityNote:
              'Protected by Firestore server-side role rules (RBAC) — no admin passwords are stored in client code.',
            pwPlaceholder: 'Administrator password',
          },
    [lang]
  );

  useEffect(() => {
    if (isAdmin) {
      setRoute('admin');
    }
  }, [isAdmin, setRoute]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError(
        lang === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور (6 أحرف على الأقل).'
          : lang === 'fr'
          ? 'Veuillez saisir votre e-mail et votre mot de passe (6 caractères min.).'
          : 'Please enter your email and password (at least 6 characters).'
      );
      return;
    }
    setBusy('email');
    try {
      const res = await adminSignInEmail(email.trim(), password);
      if (!res.ok) setError(res.error || 'Admin sign-in failed.');
    } finally {
      setBusy('none');
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy('google');
    try {
      const res = await adminSignInGoogle();
      if (!res.ok) setError(res.error || 'Google sign-in failed.');
    } finally {
      setBusy('none');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col p-5 md:p-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setRoute(user ? 'home' : 'splash')}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{copy.backApp}</span>
        </button>

        <div className="flex items-center gap-2">
          <LangSwitcher compact />
          <ThemeToggleButton />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 md:p-9 space-y-6 shadow-[var(--shadow-card)]">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <BrandLogo size="sm" />
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-text)] bg-[var(--accent-soft)] px-2.5 py-1 rounded-lg">
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin</span>
              </span>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
                {copy.badge}
              </p>
              <h1 className="text-3xl font-extrabold tracking-tight mt-1">{copy.title}</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                {copy.subtitle}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 text-xs text-[var(--text-secondary)] space-y-1">
            <p className="font-semibold text-[var(--text-primary)]">{copy.ownerHint}</p>
            <p className="font-mono text-[11px] text-[var(--accent-text)] break-all">
              {OWNER_ADMIN_EMAIL}
            </p>
          </div>

          {user && !isAdmin && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs space-y-2 text-amber-800 dark:text-amber-200"
            >
              <p className="font-semibold leading-relaxed">
                {copy.signedInDenied} ({user.email})
              </p>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  setRoute('admin-login');
                }}
                className="inline-flex items-center gap-1.5 font-bold underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.switchAccount}</span>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
              >
                {t.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pw"
                className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
              >
                {t.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="admin-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder={copy.pwPlaceholder}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  className="w-full h-11 px-3.5 pe-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm"
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] cursor-pointer p-1"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-3 text-xs font-semibold text-[var(--danger)] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy !== 'none'}
              className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {busy === 'email' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copy.signInBtn}</span>
            </button>
          </form>

          <button
            type="button"
            disabled={busy !== 'none'}
            onClick={handleGoogle}
            className="w-full h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] text-sm font-semibold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2.5"
          >
            {busy === 'google' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleMark className="w-4 h-4" />
            )}
            <span>{copy.googleBtn}</span>
          </button>

          <p className="text-[11px] text-[var(--text-muted)] flex items-start gap-1.5 leading-relaxed">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{copy.securityNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export const AdminDashboardView: React.FC = () => {
  const { user, isAdmin, setRoute, signOut, showToast } = useRise();
  const { lang, t } = usePrefs();

  const [tab, setTab] = useState<AdminTab>('users');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [listings, setListings] = useState<Property[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const [userSearch, setUserSearch] = useState('');
  const [listingFilter, setListingFilter] = useState<'all' | PropertyStatus>('all');
  const [editingUser, setEditingUser] = useState<AdminUserRow | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editRole, setEditRole] = useState<'buyer' | 'seller' | 'agent'>('buyer');
  const [editSuspended, setEditSuspended] = useState(false);
  const [savingUser, setSavingUser] = useState(false);

  const [editingListing, setEditingListing] = useState<Property | null>(null);
  const [editListingTitle, setEditListingTitle] = useState('');
  const [editListingPrice, setEditListingPrice] = useState('');
  const [editListingStatus, setEditListingStatus] = useState<PropertyStatus>('active');
  const [savingListing, setSavingListing] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<
    | { kind: 'user'; id: string; label: string }
    | { kind: 'listing'; id: string; label: string }
    | { kind: 'ticket'; id: string; label: string }
    | { kind: 'review'; id: string; label: string }
    | { kind: 'admin'; id: string; label: string }
    | null
  >(null);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [addingAdmin, setAddingAdmin] = useState(false);

  const labels = useMemo(
    () =>
      lang === 'ar'
        ? {
            consoleTitle: 'لوحة تحكم المسؤول',
            backApp: 'التطبيق',
            refresh: 'تحديث',
            kpiUsers: 'المستخدمون',
            kpiListings: 'الإعلانات',
            kpiRevenue: 'إجمالي الإيرادات',
            kpiTickets: 'تذاكر مفتوحة',
            tabUsers: 'المستخدمون',
            tabListings: 'العقارات',
            tabTx: 'المعاملات',
            tabSupport: 'الدعم والتقييمات',
            tabAdmins: 'المسؤولون',
            searchUsers: 'بحث بالاسم أو البريد أو الهاتف...',
            noUsers: 'لا يوجد مستخدمون مطابقون للبحث.',
            suspended: 'معلّق',
            active: 'نشط',
            makeAdmin: 'ترقية لمسؤول',
            removeAdmin: 'إزالة الصلاحية',
            editUserTitle: 'تعديل بيانات المستخدم',
            roleLabel: 'الدور',
            suspendUser: 'تعليق الحساب',
            editListingTitle: 'تعديل الإعلان',
            ticketsHeading: 'تذاكر الدعم الفني',
            reviewsHeading: 'إدارة التقييمات',
            resolve: 'تم الحل',
            reopen: 'إعادة فتح',
            addAdminTitle: 'إضافة مسؤول جديد',
            addAdminHint: 'يمكنك ترقية أي مستخدم مباشرة من تبويب «المستخدمون» أو إدخال UID والبريد أدناه.',
            addAdminBtn: 'منح صلاحية المسؤول',
            ownerBadge: 'المالك',
            confirmDeleteTitle: 'تأكيد الحذف النهائي',
            confirmDeleteBody: 'هل أنت متأكد أنك تريد حذف:',
          }
        : lang === 'fr'
        ? {
            consoleTitle: 'Console Administrateur',
            backApp: 'Application',
            refresh: 'Actualiser',
            kpiUsers: 'Utilisateurs',
            kpiListings: 'Annonces',
            kpiRevenue: 'Revenus totaux',
            kpiTickets: 'Tickets ouverts',
            tabUsers: 'Utilisateurs',
            tabListings: 'Annonces',
            tabTx: 'Transactions',
            tabSupport: 'Support & Avis',
            tabAdmins: 'Administrateurs',
            searchUsers: 'Rechercher par nom, e-mail ou téléphone...',
            noUsers: 'Aucun utilisateur trouvé.',
            suspended: 'Suspendu',
            active: 'Actif',
            makeAdmin: 'Promouvoir Admin',
            removeAdmin: 'Retirer Admin',
            editUserTitle: 'Modifier l’utilisateur',
            roleLabel: 'Rôle',
            suspendUser: 'Suspendre le compte',
            editListingTitle: 'Modifier l’annonce',
            ticketsHeading: 'Tickets de support',
            reviewsHeading: 'Modération des avis',
            resolve: 'Résoudre',
            reopen: 'Rouvrir',
            addAdminTitle: 'Ajouter un administrateur',
            addAdminHint: 'Vous pouvez promouvoir un utilisateur directement depuis l’onglet Utilisateurs ou saisir son UID et e-mail.',
            addAdminBtn: 'Accorder l’accès Admin',
            ownerBadge: 'Propriétaire',
            confirmDeleteTitle: 'Confirmer la suppression',
            confirmDeleteBody: 'Voulez-vous vraiment supprimer :',
          }
        : {
            consoleTitle: 'Admin Console',
            backApp: 'Open App',
            refresh: 'Refresh',
            kpiUsers: 'Users',
            kpiListings: 'Listings',
            kpiRevenue: 'Total Revenue',
            kpiTickets: 'Open Tickets',
            tabUsers: 'Users',
            tabListings: 'Listings',
            tabTx: 'Transactions',
            tabSupport: 'Support & Reviews',
            tabAdmins: 'Admins',
            searchUsers: 'Search by name, email, or phone...',
            noUsers: 'No users match your search.',
            suspended: 'Suspended',
            active: 'Active',
            makeAdmin: 'Make Admin',
            removeAdmin: 'Revoke Admin',
            editUserTitle: 'Edit User',
            roleLabel: 'Role',
            suspendUser: 'Suspend account',
            editListingTitle: 'Edit Listing',
            ticketsHeading: 'Support Tickets',
            reviewsHeading: 'Review Moderation',
            resolve: 'Resolve',
            reopen: 'Reopen',
            addAdminTitle: 'Grant Admin Access',
            addAdminHint: 'Promote any registered user directly from the Users tab or enter their Firebase UID and email below.',
            addAdminBtn: 'Add Admin',
            ownerBadge: 'Owner',
            confirmDeleteTitle: 'Confirm Permanent Deletion',
            confirmDeleteBody: 'Are you sure you want to delete:',
          },
    [lang]
  );

  const loadAll = useCallback(async (isManual = false) => {
    if (!isAdmin) return;
    if (isManual) setRefreshing(true);
    else setLoading(true);
    try {
      const [uSnap, aSnap, lSnap, txSnap, tSnap, rSnap] = await Promise.allSettled([
        getDocs(query(collection(db, 'users'), limit(200))),
        getDocs(query(collection(db, 'admins'), limit(50))),
        getDocs(query(collection(db, 'listings'), limit(200))),
        getDocs(query(collection(db, 'transactions'), limit(200))),
        getDocs(query(collection(db, 'supportTickets'), limit(200))),
        getDocs(query(collection(db, 'reviews'), limit(200))),
      ]);

      if (uSnap.status === 'fulfilled') {
        setUsers(
          uSnap.value.docs
            .map((d) => {
              const x = d.data();
              return {
                uid: d.id,
                email: String(x.email || ''),
                fullName: String(x.fullName || 'Member'),
                phone: String(x.phone || ''),
                locationLabel: String(x.locationLabel || '—'),
                role:
                  x.role === 'seller' || x.role === 'agent' || x.role === 'buyer'
                    ? x.role
                    : 'buyer',
                suspended: Boolean(x.suspended),
                provider: x.provider === 'google' ? 'google' : 'email',
                onboardingCompleted: Boolean(x.onboardingCompleted),
                createdAt: tsToIso(x.createdAt),
              } as AdminUserRow;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      }

      if (aSnap.status === 'fulfilled') {
        setAdmins(
          aSnap.value.docs.map((d) => {
            const x = d.data();
            return {
              uid: d.id,
              email: String(x.email || ''),
              createdAt: tsToIso(x.createdAt),
            };
          })
        );
      }

      if (lSnap.status === 'fulfilled') {
        setListings(
          lSnap.value.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                ownerId: String(x.ownerId || ''),
                agentId: String(x.agentId || 'ag-1'),
                title: String(x.title || ''),
                description: String(x.description || ''),
                propertyType: x.propertyType || 'apartment',
                listingCategory: x.listingCategory || 'sale',
                price: Number(x.price || 0),
                pricePeriod: x.pricePeriod || 'sale',
                address: String(x.address || ''),
                city: String(x.city || ''),
                country: String(x.country || 'Algeria'),
                lat: Number(x.lat || 0),
                lng: Number(x.lng || 0),
                bedrooms: Number(x.bedrooms || 0),
                bathrooms: Number(x.bathrooms || 0),
                areaSqm: Number(x.areaSqm || 0),
                status: (x.status === 'draft' || x.status === 'sold' ? x.status : 'active') as PropertyStatus,
                isFeatured: Number(x.serviceFee || 0) >= 2500,
                ratingAvg: 5,
                reviewCount: 0,
                serviceFee: Number(x.serviceFee || 1500),
                amenities: Array.isArray(x.amenities) ? x.amenities : [],
                images: Array.isArray(x.images) ? x.images : [],
                nearby: [],
                createdAt: tsToIso(x.createdAt),
              } as Property;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      }

      if (txSnap.status === 'fulfilled') {
        setTransactions(
          txSnap.value.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                reference: String(x.reference || ''),
                propertyId: String(x.propertyId || ''),
                propertyTitle: String(x.propertyTitle || ''),
                propertyImage: '',
                ownerName: String(x.ownerName || ''),
                paymentLabel: String(x.paymentLabel || ''),
                periodLabel: String(x.periodLabel || ''),
                promoCode: x.promoCode ? String(x.promoCode) : null,
                subtotal: Number(x.subtotal || 0),
                discount: Number(x.discount || 0),
                serviceFee: Number(x.serviceFee || 0),
                total: Number(x.total || 0),
                status: x.status === 'pending' ? 'pending' : 'completed',
                createdAt: tsToIso(x.createdAt),
              } as TransactionRecord;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      }

      if (tSnap.status === 'fulfilled') {
        setTickets(
          tSnap.value.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                subject: String(x.subject || ''),
                email: String(x.email || ''),
                message: String(x.message || ''),
                status: x.status === 'resolved' ? 'resolved' : 'open',
                createdAt: tsToIso(x.createdAt),
              } as SupportTicket;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      }

      if (rSnap.status === 'fulfilled') {
        setReviews(
          rSnap.value.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                propertyId: String(x.propertyId || ''),
                userId: String(x.userId || ''),
                userName: String(x.userName || ''),
                rating: Number(x.rating || 5),
                comment: String(x.comment || ''),
                createdAt: tsToIso(x.createdAt),
              } as Review;
            })
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) {
      setRoute('admin-login');
      return;
    }
    loadAll();
  }, [isAdmin, loadAll, setRoute]);

  const adminUidSet = useMemo(() => new Set(admins.map((a) => a.uid)), [admins]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const filteredListings = useMemo(() => {
    if (listingFilter === 'all') return listings;
    return listings.filter((l) => l.status === listingFilter);
  }, [listings, listingFilter]);

  const totalRevenue = useMemo(
    () => transactions.reduce((sum, tx) => sum + (Number.isFinite(tx.total) ? tx.total : 0), 0),
    [transactions]
  );

  const openTicketCount = useMemo(
    () => tickets.filter((tk) => tk.status === 'open').length,
    [tickets]
  );

  const openEditUser = (u: AdminUserRow) => {
    setEditingUser(u);
    setEditFullName(u.fullName);
    setEditPhone(u.phone);
    setEditLocation(u.locationLabel);
    setEditRole(u.role);
    setEditSuspended(u.suspended);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSavingUser(true);
    try {
      await updateDoc(doc(db, 'users', editingUser.uid), {
        fullName: editFullName.trim().slice(0, 120) || editingUser.fullName,
        phone: editPhone.trim().slice(0, 40),
        locationLabel: editLocation.trim().slice(0, 120),
        role: editRole,
        suspended: editSuspended,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((row) =>
          row.uid === editingUser.uid
            ? {
                ...row,
                fullName: editFullName.trim() || row.fullName,
                phone: editPhone.trim(),
                locationLabel: editLocation.trim(),
                role: editRole,
                suspended: editSuspended,
              }
            : row
        )
      );
      showToast(`${editFullName.trim() || editingUser.fullName} updated.`);
      setEditingUser(null);
    } catch (err) {
      console.error('Admin update user error:', err);
      showToast('Failed to update user.');
    } finally {
      setSavingUser(false);
    }
  };

  const handleQuickSuspend = async (u: AdminUserRow) => {
    const nextSuspended = !u.suspended;
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        suspended: nextSuspended,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((row) => (row.uid === u.uid ? { ...row, suspended: nextSuspended } : row))
      );
      showToast(nextSuspended ? `${u.fullName} suspended.` : `${u.fullName} reactivated.`);
    } catch {
      showToast('Action failed.');
    }
  };

  const handlePromoteAdmin = async (uid: string, email: string) => {
    const safeUid = uid.trim();
    const safeEmail = email.trim();
    if (!/^[a-zA-Z0-9_-]+$/.test(safeUid) || !safeEmail.includes('@')) {
      showToast('Enter a valid Firebase UID and email.');
      return;
    }
    setAddingAdmin(true);
    try {
      await setDoc(doc(db, 'admins', safeUid), {
        uid: safeUid,
        email: safeEmail.slice(0, 254),
        createdAt: serverTimestamp(),
      });
      setAdmins((prev) => [
        ...prev.filter((a) => a.uid !== safeUid),
        { uid: safeUid, email: safeEmail, createdAt: new Date().toISOString() },
      ]);
      setNewAdminUid('');
      setNewAdminEmail('');
      showToast(`${safeEmail} granted admin access.`);
    } catch (err) {
      console.error('Promote admin error:', err);
      showToast('Could not grant admin access.');
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    setSavingListing(true);
    try {
      const priceVal = Math.max(1, Number(editListingPrice) || editingListing.price);
      await updateDoc(doc(db, 'listings', editingListing.id), {
        title: editListingTitle.trim().slice(0, 80) || editingListing.title,
        price: priceVal,
        status: editListingStatus,
        updatedAt: serverTimestamp(),
      });
      setListings((prev) =>
        prev.map((item) =>
          item.id === editingListing.id
            ? {
                ...item,
                title: editListingTitle.trim() || item.title,
                price: priceVal,
                status: editListingStatus,
              }
            : item
        )
      );
      showToast('Listing updated.');
      setEditingListing(null);
    } catch {
      showToast('Failed to update listing.');
    } finally {
      setSavingListing(false);
    }
  };

  const handleQuickListingStatus = async (item: Property, status: PropertyStatus) => {
    try {
      await updateDoc(doc(db, 'listings', item.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setListings((prev) => prev.map((x) => (x.id === item.id ? { ...x, status } : x)));
      showToast(`Listing set to ${status}.`);
    } catch {
      showToast('Failed to update listing status.');
    }
  };

  const handleToggleTicketStatus = async (ticket: SupportTicket) => {
    const nextStatus = ticket.status === 'open' ? 'resolved' : 'open';
    try {
      await updateDoc(doc(db, 'supportTickets', ticket.id), { status: nextStatus });
      setTickets((prev) =>
        prev.map((x) => (x.id === ticket.id ? { ...x, status: nextStatus } : x))
      );
      showToast(`Ticket marked ${nextStatus}.`);
    } catch {
      showToast('Failed to update ticket.');
    }
  };

  const executeConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      if (confirmDelete.kind === 'user') {
        await deleteDoc(doc(db, 'users', confirmDelete.id));
        setUsers((prev) => prev.filter((x) => x.uid !== confirmDelete.id));
      } else if (confirmDelete.kind === 'listing') {
        await deleteDoc(doc(db, 'listings', confirmDelete.id));
        setListings((prev) => prev.filter((x) => x.id !== confirmDelete.id));
      } else if (confirmDelete.kind === 'ticket') {
        await deleteDoc(doc(db, 'supportTickets', confirmDelete.id));
        setTickets((prev) => prev.filter((x) => x.id !== confirmDelete.id));
      } else if (confirmDelete.kind === 'review') {
        await deleteDoc(doc(db, 'reviews', confirmDelete.id));
        setReviews((prev) => prev.filter((x) => x.id !== confirmDelete.id));
      } else if (confirmDelete.kind === 'admin') {
        await deleteDoc(doc(db, 'admins', confirmDelete.id));
        setAdmins((prev) => prev.filter((x) => x.uid !== confirmDelete.id));
      }
      showToast('Deleted.');
    } catch (err) {
      console.error('Admin delete error:', err);
      showToast('Delete failed.');
    } finally {
      setConfirmDelete(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)]/95 backdrop-blur-xl border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setRoute('home')} className="cursor-pointer">
              <BrandLogo size="sm" />
            </button>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{labels.consoleTitle}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => loadAll(true)}
              className="h-9 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[var(--border-strong)]"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{labels.refresh}</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute('home')}
              className="h-9 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:border-[var(--accent)] cursor-pointer"
            >
              {labels.backApp}
            </button>
            <LangSwitcher compact />
            <ThemeToggleButton className="w-9 h-9" />
            <button
              type="button"
              title={t.logout}
              onClick={signOut}
              className="w-9 h-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--danger)] flex items-center justify-center cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 space-y-6">
        {/* KPI Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: labels.kpiUsers, value: users.length, icon: Users },
            { label: labels.kpiListings, value: listings.length, icon: Building2 },
            {
              label: labels.kpiRevenue,
              value: formatCurrencyAmount(totalRevenue, 'DZD', lang),
              icon: CreditCard,
            },
            { label: labels.kpiTickets, value: openTicketCount, icon: LifeBuoy },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 flex items-center justify-between gap-3 shadow-[var(--shadow-card)]"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-muted)] truncate">
                    {kpi.label}
                  </p>
                  <p className="text-2xl font-extrabold tracking-tight tabular-nums truncate">
                    {kpi.value}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </section>

        {/* Tab Navigation */}
        <nav className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
          {(
            [
              { id: 'users', label: labels.tabUsers, icon: Users, count: users.length },
              { id: 'listings', label: labels.tabListings, icon: Building2, count: listings.length },
              {
                id: 'transactions',
                label: labels.tabTx,
                icon: CreditCard,
                count: transactions.length,
              },
              {
                id: 'support',
                label: labels.tabSupport,
                icon: LifeBuoy,
                count: tickets.length + reviews.length,
              },
              { id: 'admins', label: labels.tabAdmins, icon: Shield, count: admins.length },
            ] as {
              id: AdminTab;
              label: string;
              icon: React.ComponentType<{ className?: string }>;
              count: number;
            }[]
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-sm'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{item.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-[var(--text-muted)]">
            <Loader2 className="w-7 h-7 animate-spin text-[var(--accent)]" aria-hidden="true" />
            <p className="text-sm font-semibold">Loading platform data...</p>
          </div>
        ) : (
          <>
            {/* USERS TAB */}
            {tab === 'users' && (
              <div className="space-y-4">
                <div className="relative max-w-md">
                  <Search
                    className="w-4 h-4 text-[var(--text-muted)] absolute start-3.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder={labels.searchUsers}
                    className="w-full h-11 ps-10 pe-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm"
                  />
                </div>

                {filteredUsers.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                    {labels.noUsers}
                  </p>
                ) : (
                  <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto shadow-[var(--shadow-card)]">
                    <table className="w-full text-start text-sm min-w-[780px]">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-muted)]">
                          <th className="py-3 px-4 text-start">User</th>
                          <th className="py-3 px-4 text-start">Role</th>
                          <th className="py-3 px-4 text-start">Location</th>
                          <th className="py-3 px-4 text-start">Status</th>
                          <th className="py-3 px-4 text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {filteredUsers.map((row) => {
                          const isOwnerRow =
                            row.email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
                          const isAdminRow = adminUidSet.has(row.uid) || isOwnerRow;
                          return (
                            <tr key={row.uid} className="hover:bg-[var(--bg-subtle)]/50">
                              <td className="py-3.5 px-4">
                                <div className="space-y-0.5">
                                  <p className="font-bold flex items-center gap-2">
                                    <span>{row.fullName}</span>
                                    {isAdminRow && (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)] text-[10px] font-bold">
                                        <Shield className="w-2.5 h-2.5" aria-hidden="true" />
                                        {isOwnerRow ? labels.ownerBadge : 'Admin'}
                                      </span>
                                    )}
                                  </p>
                                  <p className="text-xs text-[var(--text-secondary)]">{row.email}</p>
                                  {row.phone && (
                                    <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                                      {row.phone}
                                    </p>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 capitalize font-semibold text-xs text-[var(--text-secondary)]">
                                {row.role} · {row.provider}
                              </td>
                              <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                                {row.locationLabel}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                                    row.suspended
                                      ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                >
                                  {row.suspended ? labels.suspended : labels.active}
                                </span>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    title={labels.editUserTitle}
                                    onClick={() => openEditUser(row)}
                                    className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>

                                  {!isOwnerRow && !isAdminRow && (
                                    <button
                                      type="button"
                                      title={labels.makeAdmin}
                                      onClick={() => handlePromoteAdmin(row.uid, row.email)}
                                      className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
                                    >
                                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  )}

                                  {!isOwnerRow && row.uid !== user?.id && (
                                    <>
                                      <button
                                        type="button"
                                        title={labels.suspendUser}
                                        onClick={() => handleQuickSuspend(row)}
                                        className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-amber-500 text-[var(--text-secondary)] hover:text-amber-600 cursor-pointer"
                                      >
                                        <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                      <button
                                        type="button"
                                        title={t.delete}
                                        onClick={() =>
                                          setConfirmDelete({
                                            kind: 'user',
                                            id: row.uid,
                                            label: row.email,
                                          })
                                        }
                                        className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--danger)] text-[var(--text-secondary)] hover:text-[var(--danger)] cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      </button>
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* LISTINGS TAB */}
            {tab === 'listings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'active', 'draft', 'sold'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setListingFilter(status)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold capitalize cursor-pointer border ${
                        listingFilter === status
                          ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                {filteredListings.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                    No database listings found.
                  </p>
                ) : (
                  <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto shadow-[var(--shadow-card)]">
                    <table className="w-full text-start text-sm min-w-[760px]">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-muted)]">
                          <th className="py-3 px-4 text-start">Property</th>
                          <th className="py-3 px-4 text-start">City / Country</th>
                          <th className="py-3 px-4 text-start">Price</th>
                          <th className="py-3 px-4 text-start">Status</th>
                          <th className="py-3 px-4 text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {filteredListings.map((item) => (
                          <tr key={item.id} className="hover:bg-[var(--bg-subtle)]/50">
                            <td className="py-3.5 px-4">
                              <p className="font-bold line-clamp-1">{item.title}</p>
                              <p className="text-[11px] text-[var(--text-muted)]">
                                {item.propertyType} · {item.listingCategory} · Fee{' '}
                                {item.serviceFee} DA
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                              {item.city}, {item.country}
                            </td>
                            <td className="py-3.5 px-4 text-xs font-bold tabular-nums">
                              {item.price.toLocaleString('fr-FR')}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                value={item.status}
                                onChange={(e) =>
                                  handleQuickListingStatus(item, e.target.value as PropertyStatus)
                                }
                                className="h-8 px-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-bold"
                              >
                                <option value="active">{t.statusActive}</option>
                                <option value="draft">{t.statusDraft}</option>
                                <option value="sold">{t.statusSold}</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  title={t.edit}
                                  onClick={() => {
                                    setEditingListing(item);
                                    setEditListingTitle(item.title);
                                    setEditListingPrice(String(item.price));
                                    setEditListingStatus(item.status);
                                  }}
                                  className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  title={t.delete}
                                  onClick={() =>
                                    setConfirmDelete({
                                      kind: 'listing',
                                      id: item.id,
                                      label: item.title,
                                    })
                                  }
                                  className="p-2 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--danger)] text-[var(--text-secondary)] hover:text-[var(--danger)] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* TRANSACTIONS TAB */}
            {tab === 'transactions' && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto shadow-[var(--shadow-card)]">
                {transactions.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                    {t.noTransactions}
                  </p>
                ) : (
                  <table className="w-full text-start text-sm min-w-[720px]">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-bold text-[var(--text-muted)]">
                        <th className="py-3 px-4 text-start">Reference</th>
                        <th className="py-3 px-4 text-start">Item / Plan</th>
                        <th className="py-3 px-4 text-start">Payment</th>
                        <th className="py-3 px-4 text-start">Amount</th>
                        <th className="py-3 px-4 text-end">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {transactions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="py-3.5 px-4 font-mono text-xs text-[var(--accent-text)] font-bold">
                            {tx.reference}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-xs">{tx.propertyTitle}</p>
                            <p className="text-[11px] text-[var(--text-muted)]">{tx.periodLabel}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-[var(--text-secondary)]">
                            {tx.paymentLabel}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-extrabold tabular-nums">
                            {formatCurrencyAmount(tx.total, 'DZD', lang)}
                          </td>
                          <td className="py-3.5 px-4 text-end text-xs text-[var(--text-muted)] tabular-nums">
                            {new Date(tx.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* SUPPORT & REVIEWS TAB */}
            {tab === 'support' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <LifeBuoy className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{labels.ticketsHeading}</span>
                  </h2>
                  {tickets.length === 0 ? (
                    <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                      No support tickets yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {tickets.map((tk) => (
                        <div
                          key={tk.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold">{tk.subject}</p>
                              <p className="text-xs text-[var(--text-muted)]">{tk.email}</p>
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                tk.status === 'resolved'
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {tk.status}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {tk.message}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleToggleTicketStatus(tk)}
                              className="h-8 px-3 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{tk.status === 'open' ? labels.resolve : labels.reopen}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({ kind: 'ticket', id: tk.id, label: tk.subject })
                              }
                              className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-[var(--danger)] text-xs font-bold cursor-pointer"
                            >
                              {t.delete}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-[var(--shadow-card)]">
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <MessageSquareWarning
                      className="w-4 h-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                    <span>{labels.reviewsHeading}</span>
                  </h2>
                  {reviews.length === 0 ? (
                    <p className="text-sm text-[var(--text-muted)] py-6 text-center">
                      No reviews submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((rv) => (
                        <div
                          key={rv.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold">{rv.userName}</p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                              <Star className="w-3.5 h-3.5 fill-amber-400" aria-hidden="true" />
                              {rv.rating}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                            {rv.comment}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ kind: 'review', id: rv.id, label: rv.userName })
                            }
                            className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-[var(--danger)] text-xs font-bold cursor-pointer"
                          >
                            {t.delete}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ADMINS TAB */}
            {tab === 'admins' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3 shadow-[var(--shadow-card)]">
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{labels.tabAdmins}</span>
                  </h2>
                  <div className="space-y-2.5">
                    {admins.map((ad) => {
                      const isOwnerAd = ad.email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
                      return (
                        <div
                          key={ad.uid}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold flex items-center gap-2 truncate">
                              <span>{ad.email}</span>
                              {isOwnerAd && (
                                <span className="px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)] text-[10px] font-bold">
                                  {labels.ownerBadge}
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                              {ad.uid}
                            </p>
                          </div>
                          {!isOwnerAd && ad.uid !== user?.id && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  kind: 'admin',
                                  id: ad.uid,
                                  label: ad.email,
                                })
                              }
                              className="h-8 px-3 rounded-lg border border-[var(--border-subtle)] text-[var(--danger)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                            >
                              <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{labels.removeAdmin}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4 shadow-[var(--shadow-card)] h-fit">
                  <h2 className="text-base font-extrabold flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{labels.addAdminTitle}</span>
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {labels.addAdminHint}
                  </p>
                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Firebase User UID"
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm font-mono"
                    />
                    <input
                      type="email"
                      placeholder="admin@exemple.dz"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
                    />
                    <button
                      type="button"
                      disabled={addingAdmin}
                      onClick={() => handlePromoteAdmin(newAdminUid, newAdminEmail)}
                      className="w-full h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                    >
                      {addingAdmin ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{labels.addAdminBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Edit User Modal */}
      {editingUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveUser}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4 shadow-[var(--shadow-float)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">{labels.editUserTitle}</h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{editingUser.email}</p>

            <input
              type="text"
              value={editFullName}
              onChange={(e) => setEditFullName(e.target.value)}
              placeholder={t.fullNameLabel}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              value={editPhone}
              onChange={(e) => setEditPhone(e.target.value)}
              placeholder={t.phoneLabel}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="text"
              value={editLocation}
              onChange={(e) => setEditLocation(e.target.value)}
              placeholder={t.cityLabel}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
            />

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                {labels.roleLabel}
              </label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as 'buyer' | 'seller' | 'agent')}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
              >
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="agent">Agent</option>
              </select>
            </div>

            {editingUser.email.toLowerCase() !== OWNER_ADMIN_EMAIL && (
              <label className="flex items-center gap-2.5 text-sm font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editSuspended}
                  onChange={(e) => setEditSuspended(e.target.checked)}
                  className="w-4 h-4 accent-[var(--danger)]"
                />
                <span>{labels.suspendUser}</span>
              </label>
            )}

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="h-11 px-5 rounded-xl border border-[var(--border-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={savingUser}
                className="flex-1 h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                {savingUser ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Check className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t.saveChanges}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Listing Modal */}
      {editingListing && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveListing}
            className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4 shadow-[var(--shadow-float)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">{labels.editListingTitle}</h3>
              <button
                type="button"
                onClick={() => setEditingListing(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <input
              type="text"
              value={editListingTitle}
              onChange={(e) => setEditListingTitle(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
            />
            <input
              type="number"
              min={1}
              value={editListingPrice}
              onChange={(e) => setEditListingPrice(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm tabular-nums"
            />
            <select
              value={editListingStatus}
              onChange={(e) => setEditListingStatus(e.target.value as PropertyStatus)}
              className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-sm"
            >
              <option value="active">{t.statusActive}</option>
              <option value="draft">{t.statusDraft}</option>
              <option value="sold">{t.statusSold}</option>
            </select>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingListing(null)}
                className="h-11 px-5 rounded-xl border border-[var(--border-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                disabled={savingListing}
                className="flex-1 h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
              >
                {savingListing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{t.saveChanges}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-4 shadow-[var(--shadow-float)]">
            <h3 className="text-lg font-extrabold text-[var(--danger)]">
              {labels.confirmDeleteTitle}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              {labels.confirmDeleteBody}{' '}
              <strong className="text-[var(--text-primary)]">{confirmDelete.label}</strong>?
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 h-11 rounded-xl border border-[var(--border-subtle)] text-sm font-semibold cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={executeConfirmDelete}
                className="flex-1 h-11 rounded-xl bg-[var(--danger)] text-white text-sm font-bold cursor-pointer"
              >
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
