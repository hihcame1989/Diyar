import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useRise } from '../../context/RiseContext';
import { usePrefs } from '../../context/PreferencesContext';
import { formatCurrencyAmount, getPlanById } from '../../data/countries';
import { RISE_IMAGES } from '../../data/riseSeed';
import { cardTokenSchema, registerSchema, signInSchema } from '../../lib/validation';
import { PropertyType } from '../../types/rise';
import { SafeImage } from '../SafeImage';
import { LeafletMap } from './LeafletMap';
import { LangSwitcher, ThemeToggleButton } from '../ui/PrefsControls';
import { BrandLogo } from '../ui/BrandLogo';
import { LandingPage } from './LandingPage';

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

const QUICK_WILAYAS = [
  { label: 'Alger', full: 'Alger, Algérie', lat: 36.7538, lng: 3.0588 },
  { label: 'Oran', full: 'Oran, Algérie', lat: 35.6971, lng: -0.6308 },
  { label: 'Constantine', full: 'Constantine, Algérie', lat: 36.365, lng: 6.6147 },
  { label: 'Béjaïa', full: 'Béjaïa, Algérie', lat: 36.7515, lng: 5.0557 },
  { label: 'Annaba', full: 'Annaba, Algérie', lat: 36.9, lng: 7.7667 },
  { label: 'Sétif', full: 'Sétif, Algérie', lat: 36.1911, lng: 5.4137 },
];

export const AuthOnboardingViews: React.FC = () => {
  const {
    route,
    setRoute,
    completeOnboarding,
    signInEmail,
    registerEmail,
    sendPasswordReset,
    resendVerificationEmail,
    refreshVerificationStatus,
    signInGoogle,
    signOut,
    updateProfile,
    addPaymentMethod,
    user,
    properties,
    pendingAction,
    clearPendingAction,
    consumePendingAction,
    showToast,
  } = useRise();
  const { lang, t, isRtl } = usePrefs();

  const copy = useMemo(
    () =>
      lang === 'ar'
        ? {
            orDivider: 'أو بالبريد الإلكتروني',
            tabSignIn: 'دخول',
            tabRegister: 'حساب جديد',
            forgotTitle: 'استعادة كلمة المرور',
            forgotBody: 'أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور فوراً.',
            sendResetBtn: 'إرسال رابط الاستعادة',
            resetSentTitle: 'تم إرسال الرابط',
            resetSentBody: 'تحقق من صندوق الوارد (والرسائل غير المرغوب فيها) على:',
            backToSignIn: 'العودة لتسجيل الدخول',
            enterValidEmail: 'يرجى إدخال بريد إلكتروني صحيح.',
            enterName: 'يرجى إدخال اسمك الكامل.',
            pwMin6: '6 أحرف على الأقل',
            pwStrongTip: 'حرف كبير أو رقم يزيد من الأمان',
            pwMismatch: 'كلمتا المرور غير متطابقتين.',
            pwMatch: 'كلمتا المرور متطابقتان',
            pwStrengthWeak: 'ضعيفة',
            pwStrengthMedium: 'متوسطة',
            pwStrengthStrong: 'قوية',
            switchToSignInBtn: 'سجّل الدخول بهذا البريد',
            tryGoogleNow: 'المتابعة باستخدام Google بدلاً من ذلك',
            secureNote: 'بياناتك محمية ومزامنة عبر جميع أجهزتك.',
            checkInboxTip: 'افتح بريدك واضغط على رابط التفعيل، ثم اضغط على الزر أدناه.',
            resendSuccess: 'تم إعادة إرسال رسالة التحقق إلى بريدك.',
            wrongEmail: 'استخدام بريد إلكتروني آخر',
            setupQuickWilaya: 'اختيار سريع لولاية:',
            trust1: 'عقارات بالعملة المحلية الأصلية في 10 دول',
            trust2: 'حفظ المفضلة ومراسلة الوكالات مباشرة',
            trust3: 'نشر إعلانك بباقات واضحة تبدأ من 1,500 دج',
          }
        : lang === 'fr'
        ? {
            orDivider: 'ou par e-mail',
            tabSignIn: 'Connexion',
            tabRegister: 'Inscription',
            forgotTitle: 'Réinitialiser le mot de passe',
            forgotBody: 'Saisissez votre e-mail et nous vous enverrons un lien sécurisé immédiatement.',
            sendResetBtn: 'Envoyer le lien',
            resetSentTitle: 'Lien envoyé',
            resetSentBody: 'Consultez votre boîte de réception (et vos spams) pour :',
            backToSignIn: 'Retour à la connexion',
            enterValidEmail: 'Veuillez saisir une adresse e-mail valide.',
            enterName: 'Veuillez saisir votre nom complet.',
            pwMin6: '6 caractères minimum',
            pwStrongTip: 'Ajoutez un chiffre ou une majuscule pour plus de sécurité',
            pwMismatch: 'Les mots de passe ne correspondent pas.',
            pwMatch: 'Les mots de passe correspondent',
            pwStrengthWeak: 'Faible',
            pwStrengthMedium: 'Moyen',
            pwStrengthStrong: 'Fort',
            switchToSignInBtn: 'Se connecter avec cet e-mail',
            tryGoogleNow: 'Continuer avec Google à la place',
            secureNote: 'Vos données sont sécurisées et synchronisées sur vos appareils.',
            checkInboxTip: 'Ouvrez votre boîte mail, cliquez sur le lien de confirmation, puis revenez ici.',
            resendSuccess: 'Un nouvel e-mail de vérification a été envoyé.',
            wrongEmail: 'Utiliser une autre adresse e-mail',
            setupQuickWilaya: 'Sélection rapide :',
            trust1: 'Prix authentiques en devise locale dans 10 pays',
            trust2: 'Favoris synchronisés et messagerie directe',
            trust3: 'Publication simple dès 1 500 DA',
          }
        : {
            orDivider: 'or continue with email',
            tabSignIn: 'Sign In',
            tabRegister: 'Create Account',
            forgotTitle: 'Reset your password',
            forgotBody: 'Enter your email address and we will send you a secure reset link right away.',
            sendResetBtn: 'Send reset link',
            resetSentTitle: 'Reset link sent',
            resetSentBody: 'Check your inbox (and spam folder) at:',
            backToSignIn: 'Back to sign in',
            enterValidEmail: 'Please enter a valid email address.',
            enterName: 'Please enter your full name.',
            pwMin6: 'At least 6 characters',
            pwStrongTip: 'Add a number or uppercase letter for stronger security',
            pwMismatch: 'Passwords do not match.',
            pwMatch: 'Passwords match',
            pwStrengthWeak: 'Weak',
            pwStrengthMedium: 'Fair',
            pwStrengthStrong: 'Strong',
            switchToSignInBtn: 'Sign in with this email',
            tryGoogleNow: 'Continue with Google instead',
            secureNote: 'Your account is protected and synced across all devices.',
            checkInboxTip: 'Open your inbox, click the confirmation link, then tap the button below.',
            resendSuccess: 'Verification email resent to your inbox.',
            wrongEmail: 'Use a different email address',
            setupQuickWilaya: 'Quick pick:',
            trust1: 'Authentic local currency pricing across 10 countries',
            trust2: 'Synced favorites and direct agency messaging',
            trust3: 'Publish listings clearly starting from 1,500 DA',
          },
    [lang]
  );

  const slides = [
    { title: t.slide1Title, body: t.slide1Body, image: RISE_IMAGES.hydraVilla },
    { title: t.slide2Title, body: t.slide2Body, image: RISE_IMAGES.oranApartment },
    { title: t.slide3Title, body: t.slide3Body, image: RISE_IMAGES.bejaiaLand },
  ];

  const prefTypesList: { id: PropertyType; label: string; image: string }[] = [
    { id: 'apartment', label: t.apartments, image: RISE_IMAGES.oranApartment },
    { id: 'villa', label: t.villas, image: RISE_IMAGES.hydraVilla },
    { id: 'house', label: t.houses, image: RISE_IMAGES.londonTownhouse },
    { id: 'land', label: t.land, image: RISE_IMAGES.bejaiaLand },
  ];

  const [slideIdx, setSlideIdx] = useState(0);
  const [busyAction, setBusyAction] = useState<'none' | 'google' | 'email' | 'reset' | 'verify'>('none');
  const busy = busyAction !== 'none';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  const [resendTimer, setResendTimer] = useState(30);

  const [setupStep, setSetupStep] = useState<1 | 2 | 3 | 4>(1);
  const [locLabel, setLocLabel] = useState('Alger, Algérie');
  const [locLat, setLocLat] = useState(36.7538);
  const [locLng, setLocLng] = useState(3.0588);
  const [prefTypes, setPrefTypes] = useState<PropertyType[]>(['apartment', 'villa']);
  const [cardHolder, setCardHolder] = useState('');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardBrand, setCardBrand] = useState<'Visa' | 'Mastercard' | 'Amex'>('Visa');
  const [expMonth, setExpMonth] = useState('09');
  const [expYear, setExpYear] = useState('2029');
  const [phone, setPhone] = useState('');
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    if (route !== 'verify-otp' || resendTimer <= 0) return;
    const timer = window.setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [route, resendTimer]);

  const clearFeedback = () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setAuthMessage(null);
  };

  const switchAuthRoute = (target: 'sign-in' | 'register' | 'auth-choice') => {
    if (target === 'sign-in' && regEmail && !email) setEmail(regEmail);
    if (target === 'register' && email && !regEmail) setRegEmail(email);
    setForgotMode(false);
    setResetSentTo(null);
    clearFeedback();
    setRoute(target);
  };

  const passwordStrength = useMemo(() => {
    const p = regPassword;
    if (!p) return { score: 0, label: '', barClass: 'bg-[var(--border-strong)]' };
    let score = 0;
    if (p.length >= 6) score += 1;
    if (p.length >= 8) score += 1;
    if (/[A-Z]/.test(p) || /\d/.test(p) || /[^a-zA-Z0-9]/.test(p)) score += 1;
    if (score <= 1) return { score: 1, label: copy.pwStrengthWeak, barClass: 'bg-rose-500' };
    if (score === 2) return { score: 2, label: copy.pwStrengthMedium, barClass: 'bg-amber-500' };
    return { score: 3, label: copy.pwStrengthStrong, barClass: 'bg-emerald-500' };
  }, [regPassword, copy]);

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setBusyAction('google');
    try {
      const res = await signInGoogle();
      if (!res.ok) {
        setAuthError(res.error || 'Google sign-in failed.');
        setAuthErrorCode(res.code || null);
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const parsed = signInSchema.safeParse({ email, password });
    if (!parsed.success) {
      const isEmailIssue = parsed.error.issues[0].path[0] === 'email';
      setAuthError(isEmailIssue ? copy.enterValidEmail : copy.pwMin6);
      return;
    }
    setBusyAction('email');
    try {
      const res = await signInEmail(parsed.data.email, parsed.data.password);
      if (!res.ok) {
        setAuthError(res.error || 'Sign-in failed.');
        setAuthErrorCode(res.code || null);
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError(copy.enterValidEmail);
      return;
    }
    setBusyAction('reset');
    try {
      const res = await sendPasswordReset(cleanEmail);
      if (res.ok) {
        setResetSentTo(cleanEmail);
      } else {
        setAuthError(res.error || 'Could not send reset email.');
        setAuthErrorCode(res.code || null);
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const parsed = registerSchema.safeParse({
      fullName: regName,
      email: regEmail,
      password: regPassword,
      confirmPassword: regConfirm,
    });
    if (!parsed.success) {
      const field = parsed.error.issues[0].path[0];
      if (field === 'fullName') setAuthError(copy.enterName);
      else if (field === 'email') setAuthError(copy.enterValidEmail);
      else if (field === 'password') setAuthError(copy.pwMin6);
      else if (field === 'confirmPassword') setAuthError(copy.pwMismatch);
      else setAuthError(parsed.error.issues[0].message);
      return;
    }
    setBusyAction('email');
    try {
      const res = await registerEmail(
        parsed.data.fullName,
        parsed.data.email,
        parsed.data.password
      );
      if (res.ok) {
        setResendTimer(30);
      } else {
        setAuthError(res.error || 'Registration failed.');
        setAuthErrorCode(res.code || null);
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleCheckVerified = async () => {
    setBusyAction('verify');
    clearFeedback();
    try {
      const verified = await refreshVerificationStatus();
      if (verified) {
        showToast(t.emailVerified);
        setRoute('profile-setup');
      } else {
        setAuthError(t.emailPending);
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleResend = async () => {
    setBusyAction('verify');
    clearFeedback();
    try {
      const res = await resendVerificationEmail();
      if (res.ok) {
        setResendTimer(30);
        setAuthMessage(copy.resendSuccess);
      } else {
        setAuthError(res.error || 'Could not resend email.');
      }
    } finally {
      setBusyAction('none');
    }
  };

  const handleUseDifferentEmail = async () => {
    setBusyAction('verify');
    try {
      await signOut();
      setRoute('register');
    } finally {
      setBusyAction('none');
    }
  };

  const handleFinishSetup = async () => {
    setBusyAction('email');
    try {
      await updateProfile({
        locationLabel: locLabel,
        locationLat: locLat,
        locationLng: locLng,
        preferredTypes: prefTypes,
        phone,
        onboardingCompleted: true,
      });
      setSetupModalOpen(true);
    } finally {
      setBusyAction('none');
    }
  };

  const ForwardIcon = isRtl ? ArrowLeft : ArrowRight;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const TopControls = () => (
    <div className="flex items-center gap-2">
      <LangSwitcher compact />
      <ThemeToggleButton />
    </div>
  );

  const PendingIntentBanner = () => {
    if (!pendingAction) return null;
    let label = '';
    if (pendingAction.type === 'select-plan') {
      const plan = getPlanById(pendingAction.planId);
      const pName = lang === 'ar' ? plan.nameAr : lang === 'fr' ? plan.nameFr : plan.nameEn;
      const pPrice = formatCurrencyAmount(plan.priceDzd, 'DZD', lang);
      label =
        lang === 'ar'
          ? `الباقة المختارة: ${pName} (${pPrice}) — أنشئ حساباً أو سجّل الدخول لتفعيلها ونشر عقارك.`
          : lang === 'fr'
          ? `Forfait choisi : ${pName} (${pPrice}) — créez un compte ou connectez-vous pour l’activer et publier.`
          : `Selected plan: ${pName} (${pPrice}) — create an account or sign in to activate and publish.`;
    } else if (pendingAction.type === 'favorite') {
      const prop = properties.find((p) => p.id === pendingAction.propertyId);
      const name = prop ? `« ${prop.title} »` : '';
      label =
        lang === 'ar'
          ? `أنشئ حساباً أو سجّل الدخول لحفظ العقار ${name} في المفضلة.`
          : lang === 'fr'
          ? `Connectez-vous pour sauvegarder le bien ${name} dans vos favoris.`
          : `Sign in or create an account to save ${name} to your favorites.`;
    } else if (pendingAction.type === 'open-property') {
      const prop = properties.find((p) => p.id === pendingAction.propertyId);
      const name = prop ? `« ${prop.title} »` : '';
      label =
        lang === 'ar'
          ? `أنشئ حساباً أو سجّل الدخول لعرض تفاصيل ${name}.`
          : lang === 'fr'
          ? `Connectez-vous pour consulter les détails de ${name}.`
          : `Sign in or create an account to view details for ${name}.`;
    } else if (pendingAction.type === 'start-listing') {
      label =
        lang === 'ar'
          ? 'أنشئ حساباً أو سجّل الدخول لنشر إعلانك العقاري.'
          : lang === 'fr'
          ? 'Connectez-vous ou créez un compte pour publier votre annonce.'
          : 'Sign in or create an account to publish your property listing.';
    } else {
      label =
        lang === 'ar'
          ? 'أنشئ حساباً مجانياً لاستكشاف الخريطة العالمية بالكامل.'
          : lang === 'fr'
          ? 'Créez un compte gratuit pour explorer toute la carte mondiale.'
          : 'Create a free account to explore the full interactive world map.';
    }

    return (
      <div className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-3 flex items-start justify-between gap-3 text-xs font-semibold text-[var(--accent-text)]">
        <span className="inline-flex items-start gap-2 leading-relaxed">
          <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[var(--accent)]" aria-hidden="true" />
          <span>{label}</span>
        </span>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={clearPendingAction}
          className="shrink-0 p-0.5 rounded-full hover:bg-black/10 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  };

  const AuthErrorAlert = ({ mode }: { mode: 'choice' | 'sign-in' | 'register' | 'verify' }) => {
    if (!authError) return null;
    const isProviderDisabled =
      authErrorCode === 'auth/operation-not-allowed' ||
      authErrorCode === 'auth/configuration-not-found';
    const isEmailTaken = authErrorCode === 'auth/email-already-in-use';
    const isBadCreds =
      authErrorCode === 'auth/invalid-credential' ||
      authErrorCode === 'auth/invalid-login-credentials' ||
      authErrorCode === 'auth/user-not-found' ||
      authErrorCode === 'auth/wrong-password';

    return (
      <div
        role="alert"
        className={`rounded-2xl border p-3.5 space-y-2.5 text-xs ${
          isProviderDisabled
            ? 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200'
            : 'border-[var(--danger)]/35 bg-[var(--danger-soft)] text-[var(--danger)]'
        }`}
      >
        <div className="flex items-start gap-2.5 font-semibold leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{authError}</span>
        </div>

        {(isProviderDisabled || isEmailTaken || (isBadCreds && mode === 'sign-in')) && (
          <div className="flex flex-wrap gap-2 ps-6">
            {isProviderDisabled && (
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-bold hover:border-[var(--accent)] cursor-pointer"
              >
                <GoogleMark className="w-3.5 h-3.5" />
                <span>{copy.tryGoogleNow}</span>
              </button>
            )}
            {isEmailTaken && mode === 'register' && (
              <button
                type="button"
                onClick={() => switchAuthRoute('sign-in')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-text)] font-bold hover:border-[var(--accent)] cursor-pointer"
              >
                <span>{copy.switchToSignInBtn}</span>
              </button>
            )}
            {isBadCreds && mode === 'sign-in' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setResetSentTo(null);
                    setForgotMode(true);
                  }}
                  className="underline font-bold cursor-pointer"
                >
                  {t.forgotPassword}
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => switchAuthRoute('register')}
                  className="underline font-bold cursor-pointer"
                >
                  {t.createAccount}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const SplitAuthShell: React.FC<{
    children: React.ReactNode;
    onBack?: () => void;
    backLabel?: string;
    heroImage?: string;
  }> = ({ children, onBack, backLabel, heroImage = RISE_IMAGES.hydraVilla }) => (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] grid grid-cols-1 lg:grid-cols-12">
      <div className="hidden lg:flex lg:col-span-5 xl:col-span-6 relative flex-col justify-between overflow-hidden min-h-screen">
        <SafeImage
          src={heroImage}
          alt="Diyar architectural property"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/35" />

        <div className="relative z-10 p-10">
          <button
            type="button"
            onClick={() => setRoute('splash')}
            className="cursor-pointer inline-flex items-center rounded-2xl bg-white/10 backdrop-blur-md px-3.5 py-2 border border-white/15"
          >
            <BrandLogo size="sm" inverted />
          </button>
        </div>

        <div className="relative z-10 p-10 xl:p-14 text-white space-y-6 max-w-xl">
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-300">
              {t.brandSub}
            </p>
            <h2 className="text-3xl xl:text-4xl font-extrabold leading-[1.15] tracking-tight">
              {t.tagline}
            </h2>
          </div>

          <ul className="space-y-2.5 pt-2">
            {[copy.trust1, copy.trust2, copy.trust3].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-white/90">
                <span className="w-5 h-5 rounded-full bg-emerald-500/25 border border-emerald-300/40 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="lg:col-span-7 xl:col-span-6 flex flex-col min-h-screen px-5 py-5 md:px-10 md:py-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <BackIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{backLabel || t.back}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setRoute('splash')}
                className="lg:hidden cursor-pointer"
              >
                <BrandLogo size="sm" />
              </button>
            )}
          </div>
          <TopControls />
        </div>

        <div className="flex-1 flex items-center justify-center py-6 md:py-10">
          <div className="w-full max-w-[440px] space-y-6">{children}</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)] pt-2">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{copy.secureNote}</span>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setRoute('admin-login')}
            className="font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-text)] underline cursor-pointer"
          >
            Admin
          </button>
        </div>
      </div>
    </div>
  );

  // 1. LANDING PAGE (pre-login)
  if (route === 'splash') {
    return <LandingPage />;
  }

  // 2. ONBOARDING
  if (route === 'onboarding') {
    const slide = slides[slideIdx];
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col">
        <div className="px-5 md:px-10 h-16 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <button
            type="button"
            onClick={() => setRoute('splash')}
            className="cursor-pointer"
          >
            <BrandLogo size="sm" />
          </button>
          <div className="flex items-center gap-3">
            <TopControls />
            <button
              type="button"
              onClick={completeOnboarding}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {t.skip}
            </button>
          </div>
        </div>

        <div className="flex-1 max-w-6xl w-full mx-auto px-5 md:px-10 py-8 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12 items-center">
          <div className="lg:col-span-7 aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
            <SafeImage
              src={slide.image}
              alt={slide.title}
              fallbackTitle={slide.title}
              className="w-full h-full"
              loading="eager"
            />
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-bold text-[var(--accent-text)] tabular-nums">
              0{slideIdx + 1} / 0{slides.length}
            </p>
            <h1 className="text-3xl md:text-4xl font-extrabold leading-[1.15] tracking-tight">
              {slide.title}
            </h1>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">{slide.body}</p>

            <div className="flex items-center gap-2 pt-2">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === slideIdx ? 'w-10 bg-[var(--accent)]' : 'w-4 bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-3 pt-4">
              {slideIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setSlideIdx((s) => s - 1)}
                  className="h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  {t.back}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (slideIdx < slides.length - 1) setSlideIdx((s) => s + 1);
                  else completeOnboarding();
                }}
                className="flex-1 h-12 px-6 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>{slideIdx < slides.length - 1 ? t.next : t.continueToSignIn}</span>
                <ForwardIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. AUTH CHOICE
  if (route === 'auth-choice') {
    return (
      <SplitAuthShell
        onBack={() => setRoute('splash')}
        backLabel={t.backToHome}
        heroImage={RISE_IMAGES.hydraVilla}
      >
        <div className="space-y-2">
          <div className="lg:hidden mb-3">
            <BrandLogo size="sm" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {t.readyTitle}
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {t.readyBody}
          </p>
        </div>

        <PendingIntentBanner />

        <div className="grid grid-cols-2 gap-3">
          <SafeImage
            src={RISE_IMAGES.oranApartment}
            alt="Oran coastal flat"
            className="aspect-[4/3] rounded-2xl border border-[var(--border-subtle)]"
          />
          <SafeImage
            src={RISE_IMAGES.bejaiaLand}
            alt="Béjaïa coastal land"
            className="aspect-[4/3] rounded-2xl border border-[var(--border-subtle)]"
          />
        </div>

        <AuthErrorAlert mode="choice" />

        <div className="space-y-3">
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignIn}
            className="w-full h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-semibold hover:border-[var(--border-strong)] hover:bg-[var(--bg-subtle)] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2.5 shadow-[var(--shadow-card)] transition-colors"
          >
            {busyAction === 'google' ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleMark className="w-4 h-4" />
            )}
            <span>{t.continueGoogle}</span>
          </button>

          <button
            type="button"
            onClick={() => switchAuthRoute('sign-in')}
            className="w-full h-12 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2.5"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            <span>{t.continueEmail}</span>
          </button>
        </div>

        <p className="text-center text-sm text-[var(--text-secondary)]">
          {t.newToBrand}{' '}
          <button
            type="button"
            onClick={() => switchAuthRoute('register')}
            className="font-bold text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            {t.createAccount}
          </button>
        </p>
      </SplitAuthShell>
    );
  }

  // 4. SIGN IN / REGISTER (Unified modern card)
  if (route === 'sign-in' || route === 'register') {
    const isSignIn = route === 'sign-in';

    return (
      <SplitAuthShell
        onBack={() => (forgotMode ? (setForgotMode(false), setResetSentTo(null), clearFeedback()) : setRoute('splash'))}
        backLabel={forgotMode ? copy.backToSignIn : t.backToHome}
        heroImage={isSignIn ? RISE_IMAGES.hydraVilla : RISE_IMAGES.oranApartment}
      >
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 md:p-8 space-y-5 shadow-[var(--shadow-card)]">
          {/* Segmented Tabs */}
          {!forgotMode && (
            <div
              role="tablist"
              className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={isSignIn}
                onClick={() => switchAuthRoute('sign-in')}
                className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSignIn
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {copy.tabSignIn}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isSignIn}
                onClick={() => switchAuthRoute('register')}
                className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  !isSignIn
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {copy.tabRegister}
              </button>
            </div>
          )}

          {/* Header */}
          <div className="space-y-1.5">
            <h1 className="text-2xl md:text-[26px] font-extrabold tracking-tight text-[var(--text-primary)]">
              {forgotMode ? copy.forgotTitle : isSignIn ? t.signIn : t.createAccount}
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {forgotMode
                ? copy.forgotBody
                : isSignIn
                ? t.signInSubtitle
                : t.registerSubtitle}
            </p>
          </div>

          {!forgotMode && <PendingIntentBanner />}

          {/* FORGOT PASSWORD VIEW */}
          {forgotMode ? (
            resetSentTo ? (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 space-y-3 text-center">
                <div className="w-11 h-11 mx-auto rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-extrabold text-[var(--text-primary)]">
                  {copy.resetSentTitle}
                </p>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {copy.resetSentBody}{' '}
                  <strong className="text-[var(--text-primary)]">{resetSentTo}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setResetSentTo(null);
                    clearFeedback();
                  }}
                  className="w-full h-11 rounded-xl bg-[var(--accent)] text-white text-sm font-bold cursor-pointer"
                >
                  {copy.backToSignIn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="fp-email"
                    className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                  >
                    {t.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-[var(--text-muted)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="fp-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (authError) clearFeedback();
                      }}
                      placeholder="nom@exemple.dz"
                      className="w-full h-11 ps-10 pe-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <AuthErrorAlert mode="sign-in" />

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
                >
                  {busyAction === 'reset' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <KeyRound className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copy.sendResetBtn}</span>
                </button>
              </form>
            )
          ) : (
            <>
              {/* Google Quick Sign-In */}
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full h-11 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-sm font-semibold text-[var(--text-primary)] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2.5 transition-colors"
              >
                {busyAction === 'google' ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleMark className="w-4 h-4" />
                )}
                <span>{t.continueGoogle}</span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-1 border-t border-[var(--border-subtle)]" />
                <span className="px-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  {copy.orDivider}
                </span>
                <div className="flex-1 border-t border-[var(--border-subtle)]" />
              </div>

              {/* SIGN IN FORM */}
              {isSignIn ? (
                <form onSubmit={handleSignIn} className="space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="si-email"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="si-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (authError) clearFeedback();
                      }}
                      placeholder="nom@exemple.dz"
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="si-pw"
                        className="text-xs font-semibold text-[var(--text-secondary)]"
                      >
                        {t.passwordLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          clearFeedback();
                          setResetSentTo(null);
                          setForgotMode(true);
                        }}
                        className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                      >
                        {t.forgotPassword}
                      </button>
                    </div>
                    <div className="relative">
                      <input
                        id="si-pw"
                        type={showPw ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (authError) clearFeedback();
                        }}
                        className="w-full h-11 px-3.5 pe-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        aria-label={showPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPw((s) => !s)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                      >
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {authMessage && (
                    <p className="text-xs font-medium text-[var(--accent-text)] bg-[var(--accent-soft)] rounded-xl p-3">
                      {authMessage}
                    </p>
                  )}

                  <AuthErrorAlert mode="sign-in" />

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 transition-colors"
                  >
                    {busyAction === 'email' && (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>{t.signIn}</span>
                  </button>
                </form>
              ) : (
                /* REGISTER FORM */
                <form onSubmit={handleRegister} className="space-y-3.5" noValidate>
                  <div>
                    <label
                      htmlFor="rg-name"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {t.fullNameLabel}
                    </label>
                    <input
                      id="rg-name"
                      type="text"
                      autoComplete="name"
                      value={regName}
                      onChange={(e) => {
                        setRegName(e.target.value);
                        if (authError) clearFeedback();
                      }}
                      placeholder="Amira Ziani"
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rg-email"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {t.emailLabel}
                    </label>
                    <input
                      id="rg-email"
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (authError) clearFeedback();
                      }}
                      placeholder="nom@exemple.dz"
                      className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="rg-pw"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {t.passwordLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="rg-pw"
                        type={showRegPw ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => {
                          setRegPassword(e.target.value);
                          if (authError) clearFeedback();
                        }}
                        className="w-full h-11 px-3.5 pe-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        aria-label={showRegPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowRegPw((s) => !s)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                      >
                        {showRegPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {regPassword && (
                      <div className="mt-2 space-y-1">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[1, 2, 3].map((step) => (
                            <span
                              key={step}
                              className={`h-1 rounded-full transition-colors ${
                                passwordStrength.score >= step
                                  ? passwordStrength.barClass
                                  : 'bg-[var(--border-subtle)]'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] flex items-center justify-between">
                          <span>{passwordStrength.label}</span>
                          <span>{regPassword.length < 6 ? copy.pwMin6 : copy.pwStrongTip}</span>
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="rg-cf"
                      className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                    >
                      {t.confirmPasswordLabel}
                    </label>
                    <div className="relative">
                      <input
                        id="rg-cf"
                        type={showRegConfirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={regConfirm}
                        onChange={(e) => {
                          setRegConfirm(e.target.value);
                          if (authError) clearFeedback();
                        }}
                        className="w-full h-11 px-3.5 pe-11 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        aria-label={showRegConfirm ? 'Hide password' : 'Show password'}
                        onClick={() => setShowRegConfirm((s) => !s)}
                        className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                      >
                        {showRegConfirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {regConfirm && (
                      <p
                        className={`mt-1 text-[11px] font-semibold ${
                          regPassword === regConfirm ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--danger)]'
                        }`}
                      >
                        {regPassword === regConfirm ? `✓ ${copy.pwMatch}` : copy.pwMismatch}
                      </p>
                    )}
                  </div>

                  <AuthErrorAlert mode="register" />

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 transition-colors"
                  >
                    {busyAction === 'email' && (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    )}
                    <span>{t.createAndVerify}</span>
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </SplitAuthShell>
    );
  }

  // 5. EMAIL VERIFICATION
  if (route === 'verify-otp') {
    return (
      <SplitAuthShell heroImage={RISE_IMAGES.bejaiaLand}>
        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 md:p-8 space-y-6 shadow-[var(--shadow-card)]">
          {/* Mini Flow Steps */}
          <div className="flex items-center justify-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>1</span>
            </span>
            <span className="w-8 h-px bg-[var(--accent)]" />
            <span className="inline-flex items-center gap-1 text-[var(--accent-text)]">
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>2</span>
            </span>
            <span className="w-8 h-px bg-[var(--border-subtle)]" />
            <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3</span>
            </span>
          </div>

          <div className="text-center space-y-2.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
              <Mail className="w-7 h-7" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              {t.verifyTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {t.verifyBody}{' '}
              <strong className="text-[var(--text-primary)] break-all">{user?.email}</strong>
            </p>
            <p className="text-xs text-[var(--text-muted)]">{copy.checkInboxTip}</p>
          </div>

          {authMessage && (
            <p className="text-xs font-semibold text-[var(--accent-text)] bg-[var(--accent-soft)] rounded-xl p-3 text-center">
              {authMessage}
            </p>
          )}
          <AuthErrorAlert mode="verify" />

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleCheckVerified}
              className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {busyAction === 'verify' ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{t.verifyButton}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setRoute('profile-setup')}
              className="w-full h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {t.verifyLater}
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 pt-1 text-xs text-[var(--text-muted)]">
            {resendTimer > 0 ? (
              <span className="tabular-nums">
                {t.resendIn} <strong>{resendTimer}s</strong>
              </span>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={handleResend}
                className="font-bold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                {t.resendEmail}
              </button>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={handleUseDifferentEmail}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
            >
              {copy.wrongEmail}
            </button>
          </div>
        </div>
      </SplitAuthShell>
    );
  }

  // 6. PROFILE COMPLETION WIZARD
  const progressPct = (setupStep / 4) * 100;
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] p-5 md:p-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BrandLogo size="sm" />
              <span className="hidden sm:inline text-sm font-bold text-[var(--text-secondary)]">
                · {t.completeProfile}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--text-muted)] tabular-nums">
                {t.step} {setupStep} {t.of} 4
              </span>
              <TopControls />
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

          {/* Progress Bar */}
          <div className="h-1.5 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 md:p-8 shadow-[var(--shadow-card)]">
          {setupStep === 1 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t.addLocationTitle}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">{t.addLocationBody}</p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  {copy.setupQuickWilaya}
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_WILAYAS.map((w) => {
                    const active = locLabel.toLowerCase().includes(w.label.toLowerCase());
                    return (
                      <button
                        key={w.label}
                        type="button"
                        onClick={() => {
                          setLocLabel(w.full);
                          setLocLat(w.lat);
                          setLocLng(w.lng);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                            : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                        }`}
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                value={locLabel}
                onChange={(e) => setLocLabel(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
              />
              <LeafletMap
                properties={[]}
                center={[locLat, locLng]}
                zoom={9}
                pickerMode
                onPickLocation={(lat, lng) => {
                  setLocLat(lat);
                  setLocLng(lng);
                }}
                className="h-[260px] w-full rounded-2xl overflow-hidden border border-[var(--border-subtle)]"
              />
              <p className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5 tabular-nums">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>
                  {locLat.toFixed(4)}, {locLng.toFixed(4)}
                </span>
              </p>
              <button
                type="button"
                onClick={() => setSetupStep(2)}
                className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>{t.saveContinue}</span>
                <ForwardIcon className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {setupStep === 2 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t.prefTypesTitle}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">{t.prefTypesBody}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {prefTypesList.map((item) => {
                  const selected = prefTypes.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setPrefTypes((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((x) => x !== item.id)
                            : [...prev, item.id]
                        )
                      }
                      className={`rounded-2xl overflow-hidden border text-start cursor-pointer transition-all ${
                        selected
                          ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/25 bg-[var(--accent-soft)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <SafeImage
                        src={item.image}
                        alt={item.label}
                        className="aspect-[4/3] w-full"
                      />
                      <div className="p-3 flex items-center justify-between">
                        <span className="text-sm font-bold">{item.label}</span>
                        {selected && (
                          <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-white flex items-center justify-center">
                            <Check className="w-3 h-3" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSetupStep(1)}
                  className="h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
                >
                  {t.back}
                </button>
                <button
                  type="button"
                  onClick={() => setSetupStep(3)}
                  className="flex-1 h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{t.continue}</span>
                  <ForwardIcon className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {setupStep === 3 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t.paymentTitle}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">{t.paymentBody}</p>
              </div>
              <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-5 space-y-4">
                <input
                  type="text"
                  placeholder={t.cardHolder}
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={cardBrand}
                    onChange={(e) => setCardBrand(e.target.value as 'Visa' | 'Mastercard' | 'Amex')}
                    className="h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]"
                  >
                    <option value="Visa">CIB / Visa</option>
                    <option value="Mastercard">Edahabia / MC</option>
                    <option value="Amex">Amex</option>
                  </select>
                  <input
                    type="text"
                    maxLength={4}
                    placeholder={t.last4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                    className="h-11 px-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm tabular-nums text-[var(--text-primary)]"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="MM"
                      value={expMonth}
                      onChange={(e) => setExpMonth(e.target.value.replace(/\D/g, ''))}
                      className="h-11 px-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm tabular-nums text-center text-[var(--text-primary)]"
                    />
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="YYYY"
                      value={expYear}
                      onChange={(e) => setExpYear(e.target.value.replace(/\D/g, ''))}
                      className="h-11 px-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm tabular-nums text-center text-[var(--text-primary)]"
                    />
                  </div>
                </div>
                {setupError && <p className="text-xs font-semibold text-[var(--danger)]">{setupError}</p>}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setSetupStep(2)}
                  className="h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
                >
                  {t.back}
                </button>
                <button
                  type="button"
                  onClick={() => setSetupStep(4)}
                  className="h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  {t.skip}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const res = cardTokenSchema.safeParse({
                      cardHolder: cardHolder || user?.fullName || 'Guest',
                      last4: cardLast4,
                      expMonth,
                      expYear,
                      brand: cardBrand,
                    });
                    if (!res.success) {
                      setSetupError(res.error.issues[0].message);
                      return;
                    }
                    setSetupError(null);
                    setBusyAction('email');
                    try {
                      await addPaymentMethod({
                        brand: res.data.brand,
                        last4: res.data.last4,
                        expMonth: res.data.expMonth,
                        expYear: res.data.expYear,
                      });
                    } catch {
                      // allow advancing even if offline
                    } finally {
                      setBusyAction('none');
                    }
                    setSetupStep(4);
                  }}
                  className="flex-1 min-w-[160px] h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{t.saveTokenContinue}</span>
                </button>
              </div>
            </div>
          )}

          {setupStep === 4 && (
            <div className="space-y-5">
              <div className="space-y-1">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                  {t.contactTitle}
                </h1>
              </div>
              <div>
                <label
                  htmlFor="setup-phone"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  {t.phoneOptional}
                </label>
                <input
                  id="setup-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+213 550 14 28 90"
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setSetupStep(3)}
                  className="h-12 px-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-sm font-semibold cursor-pointer"
                >
                  {t.back}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleFinishSetup}
                  className="flex-1 h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer flex items-center justify-center gap-2"
                >
                  {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{t.finishSetup}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {setupModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-8 max-w-sm w-full text-center space-y-4 shadow-[var(--shadow-float)]">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--accent)] text-white flex items-center justify-center">
              <Check className="w-7 h-7" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-extrabold">{t.accountCreated}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{t.accountCreatedBody}</p>
            <button
              type="button"
              onClick={async () => {
                setSetupModalOpen(false);
                if (pendingAction) {
                  await consumePendingAction(user?.id);
                } else {
                  setRoute('home');
                }
              }}
              className="w-full h-12 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-bold cursor-pointer"
            >
              {pendingAction?.type === 'select-plan'
                ? t.publishWithPlan
                : pendingAction?.type === 'favorite'
                ? t.navSaved
                : t.startExploring}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
