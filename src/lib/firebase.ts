import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: pass explicit firestoreDatabaseId from firebase-applet-config.json
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration — client is offline.');
    }
    // Permission denied on nonexistent test doc still confirms live reachability
    return false;
  }
}

export function getAuthErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code: unknown }).code);
  }
  return '';
}

export function getFriendlyAuthError(
  err: unknown,
  lang: 'fr' | 'ar' | 'en' = 'fr'
): string {
  const code = getAuthErrorCode(err);

  const messages: Record<string, { fr: string; ar: string; en: string }> = {
    'auth/invalid-email': {
      fr: 'Veuillez saisir une adresse e-mail valide.',
      ar: 'يرجى إدخال بريد إلكتروني صحيح.',
      en: 'Please enter a valid email address.',
    },
    'auth/user-not-found': {
      fr: 'E-mail ou mot de passe incorrect. Vérifiez vos identifiants ou réinitialisez votre mot de passe.',
      ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق من بياناتك أو أعد تعيين كلمة المرور.',
      en: 'Incorrect email or password. Double-check your credentials or reset your password.',
    },
    'auth/invalid-credential': {
      fr: 'E-mail ou mot de passe incorrect. Vérifiez vos identifiants ou réinitialisez votre mot de passe.',
      ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق من بياناتك أو أعد تعيين كلمة المرور.',
      en: 'Incorrect email or password. Double-check your credentials or reset your password.',
    },
    'auth/invalid-login-credentials': {
      fr: 'E-mail ou mot de passe incorrect. Vérifiez vos identifiants ou réinitialisez votre mot de passe.',
      ar: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق من بياناتك أو أعد تعيين كلمة المرور.',
      en: 'Incorrect email or password. Double-check your credentials or reset your password.',
    },
    'auth/wrong-password': {
      fr: 'Mot de passe incorrect. Essayez à nouveau ou réinitialisez-le.',
      ar: 'كلمة المرور غير صحيحة. حاول مجدداً أو أعد تعيينها.',
      en: 'Incorrect password. Try again or reset it.',
    },
    'auth/email-already-in-use': {
      fr: 'Un compte existe déjà avec cet e-mail. Connectez-vous à la place.',
      ar: 'يوجد حساب بالفعل بهذا البريد الإلكتروني. قم بتسجيل الدخول بدلاً من ذلك.',
      en: 'An account with this email already exists. Try signing in instead.',
    },
    'auth/weak-password': {
      fr: 'Le mot de passe doit contenir au moins 6 caractères.',
      ar: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      en: 'Password should be at least 6 characters long.',
    },
    'auth/too-many-requests': {
      fr: 'Trop de tentatives. Patientez quelques instants avant de réessayer.',
      ar: 'محاولات كثيرة جداً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
      en: 'Too many attempts. Please wait a moment and try again.',
    },
    'auth/operation-not-allowed': {
      fr: 'La connexion par e-mail/mot de passe n’est pas encore activée dans Firebase Console (Authentication → Sign-in method → Email/Password). Utilisez Google en attendant.',
      ar: 'تسجيل الدخول بالبريد وكلمة المرور غير مفعّل بعد في Firebase Console (Authentication → Sign-in method → Email/Password). يمكنك استخدام Google الآن.',
      en: 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). You can continue with Google right now.',
    },
    'auth/configuration-not-found': {
      fr: 'Ce mode de connexion n’est pas encore configuré dans Firebase Console. Essayez « Continuer avec Google ».',
      ar: 'طريقة تسجيل الدخول هذه غير مهيأة بعد في Firebase Console. جرب المتابعة باستخدام Google.',
      en: 'This sign-in provider is not configured yet in Firebase Console. Try Continue with Google.',
    },
    'auth/unauthorized-domain': {
      fr: 'Ce domaine n’est pas autorisé pour Google Sign-In dans Firebase Console (Authentication → Settings → Authorized domains).',
      ar: 'هذا النطاق غير مصرح به لتسجيل الدخول عبر Google في Firebase Console (Authentication → Settings → Authorized domains).',
      en: 'This domain is not authorized for Google Sign-In in Firebase Console (Authentication → Settings → Authorized domains).',
    },
    'auth/popup-closed-by-user': {
      fr: 'La fenêtre Google a été fermée avant la fin de la connexion.',
      ar: 'تم إغلاق نافذة Google قبل إكمال تسجيل الدخول.',
      en: 'Google sign-in popup was closed before completing.',
    },
    'auth/cancelled-popup-request': {
      fr: 'Une autre fenêtre de connexion était déjà ouverte. Réessayez.',
      ar: 'تم إلغاء الطلب بسبب فتح نافذة تسجيل دخول أخرى. حاول مجدداً.',
      en: 'Another sign-in window was already open. Please try again.',
    },
    'auth/popup-blocked': {
      fr: 'Votre navigateur a bloqué la fenêtre Google. Autorisez les pop-ups puis réessayez.',
      ar: 'حظر المتصفح نافذة Google. اسمح بالنوافذ المنبثقة ثم حاول مرة أخرى.',
      en: 'Your browser blocked the sign-in popup. Allow popups for this site and try again.',
    },
    'auth/account-exists-with-different-credential': {
      fr: 'Un compte existe déjà avec cet e-mail via un autre mode de connexion (ex. Google).',
      ar: 'يوجد حساب بهذا البريد عبر طريقة دخول أخرى (مثل Google).',
      en: 'An account already exists with this email using a different sign-in method (such as Google).',
    },
    'auth/user-disabled': {
      fr: 'Ce compte a été désactivé. Contactez le support.',
      ar: 'تم تعطيل هذا الحساب. يرجى التواصل مع الدعم.',
      en: 'This account has been disabled. Please contact support.',
    },
    'auth/network-request-failed': {
      fr: 'Erreur réseau. Vérifiez votre connexion Internet et réessayez.',
      ar: 'خطأ في الشبكة. تحقق من اتصال الإنترنت وحاول مجدداً.',
      en: 'Network error. Check your connection and try again.',
    },
    'auth/requires-recent-login': {
      fr: 'Par sécurité, reconnectez-vous avant de supprimer votre compte.',
      ar: 'لأسباب أمنية، يرجى تسجيل الخروج والدخول مجدداً قبل حذف الحساب.',
      en: 'For security, please sign out and sign back in before deleting your account.',
    },
  };

  if (code && messages[code]) {
    return messages[code][lang];
  }

  const raw = err instanceof Error ? err.message : '';
  if (raw.includes('permission-denied') || raw.includes('Missing or insufficient permissions')) {
    return lang === 'ar'
      ? 'تعذر حفظ بيانات الملف الشخصي مؤقتاً. حاول تسجيل الدخول مجدداً.'
      : lang === 'fr'
      ? 'Impossible d’enregistrer le profil pour le moment. Veuillez réessayer.'
      : 'Could not save your profile right now. Please try signing in again.';
  }

  return lang === 'ar'
    ? 'حدث خطأ أثناء المصادقة. يرجى المحاولة مرة أخرى.'
    : lang === 'fr'
    ? 'Erreur d’authentification. Veuillez réessayer.'
    : 'Authentication error. Please try again.';
}
