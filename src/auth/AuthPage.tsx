import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Mail,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthProvider';
import { signInWithGooglePopup } from '@/auth/googleGsi';
import { useToast } from '@/components/crud/ToastProvider';
import { useI18n } from '@/i18n/I18nProvider';

export interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { login, loginWithGoogle, loginDemo, sendCode, register } = useAuth();
  const { notify } = useToast();
  const { locale, setLocale, t } = useI18n();

  // Left showcase carousel
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      icon: Building2,
      title: t('auth.slide1Title'),
      desc: t('auth.slide1Desc'),
    },
    {
      icon: Users,
      title: t('auth.slide2Title'),
      desc: t('auth.slide2Desc'),
    },
    {
      icon: ShieldCheck,
      title: t('auth.slide3Title'),
      desc: t('auth.slide3Desc'),
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 3);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  // Login state
  const [loginEmail, setLoginEmail] = useState('admin@tenantops.io');
  const [loginPassword, setLoginPassword] = useState('password123');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Register 3-step state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [regEmail, setRegEmail] = useState('');
  const [regCode, setRegCode] = useState('');
  const [regName, setRegName] = useState('');
  const [regPassword, setRegPassword] = useState('');

  useEffect(() => {
    setErrorMessage(null);
    setStep(1);
  }, [mode]);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await login({ email: loginEmail, password: loginPassword });
      navigate('/workspaces', { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
      if (googleClientId) {
        const profile = await signInWithGooglePopup(googleClientId);
        await loginWithGoogle(profile);
      } else {
        await loginDemo('google');
      }
      navigate('/workspaces', { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendCode = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const res = await sendCode(regEmail);
      setRegCode(res.demoCode);
      notify(t('auth.codeSentToast', { code: res.demoCode }));
      setStep(2);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to send verification code.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await register({
        email: regEmail,
        code: regCode,
        name: regName,
        password: regPassword,
      });
      setStep(3);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to create account.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const CurrentSlideIcon = slides[activeSlide]!.icon;

  return (
    <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
      {/* Left Brand & Showcase Panel */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-slate-950 px-12 text-white lg:flex">
        {/* Atmospheric gradient & subtle geometric grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 25%, rgba(79, 70, 229, 0.42), transparent 50%), radial-gradient(circle at 80% 75%, rgba(14, 165, 233, 0.34), transparent 52%), linear-gradient(135deg, #060b19 0%, #0f172a 55%, #0c2340 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(148, 163, 184, 0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.18) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 flex max-w-md flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/35 ring-1 ring-white/20">
            <Layers className="h-8 w-8 text-white" />
          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight text-white">
            TenantOps
          </h1>
          <p className="mt-2 text-base font-medium text-sky-100/90">
            {t('auth.brandTagline')}
          </p>

          <div className="mt-14 flex flex-col items-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur-sm">
              <CurrentSlideIcon className="h-5 w-5 text-sky-200" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white">
              {slides[activeSlide]!.title}
            </h2>
            <p className="mt-2 min-h-[44px] text-sm leading-relaxed text-slate-300">
              {slides[activeSlide]!.desc}
            </p>

            <div className="mt-6 flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => setActiveSlide(index)}
                  aria-label={`Slide ${index + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    activeSlide === index
                      ? 'w-6 bg-white'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="relative flex flex-col justify-between px-6 py-6 sm:px-10">
        {/* Top-right Language Switcher */}
        <div className="flex items-center justify-between lg:justify-end">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              TenantOps
            </span>
          </div>

          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs"
            role="group"
            aria-label="Language switcher"
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                locale === 'en'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('zh')}
              aria-pressed={locale === 'zh'}
              className={`rounded-md px-2 py-1 font-medium transition-colors ${
                locale === 'zh'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              中文
            </button>
          </div>
        </div>

        {/* Centered Elevated Auth Card */}
        <div className="mx-auto my-auto w-full max-w-[420px] rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/60">
          {mode === 'login' ? (
            <>
              <div className="text-center">
                <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                  {t('auth.loginTitle')}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {t('auth.loginSubtitle')}
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    {t('auth.emailLabel')}
                  </label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={t('auth.emailPlaceholder')}
                      className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-slate-700"
                  >
                    {t('auth.passwordLabel')}
                  </label>
                  <div className="relative mt-1.5">
                    <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t('auth.passwordPlaceholder')}
                      className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-400">{t('auth.demoHint')}</p>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSubmitting ? t('auth.signingIn') : t('auth.loginButton')}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs text-slate-400">
                  {t('auth.orDivider')}
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleGoogleSignIn()}
                className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>{t('auth.continueGoogle')}</span>
              </button>

              <p className="mt-6 text-center text-xs text-slate-500">
                {t('auth.noAccount')}{' '}
                <Link
                  to="/register"
                  className="font-medium text-indigo-600 hover:text-indigo-700"
                >
                  {t('auth.goRegister')}
                </Link>
              </p>
            </>
          ) : (
            <>
              {/* 3-Step Registration Stepper */}
              <div className="mb-7 flex items-center justify-between">
                {[
                  { num: 1 as const, label: t('auth.step1') },
                  { num: 2 as const, label: t('auth.step2') },
                  { num: 3 as const, label: t('auth.step3') },
                ].map((item, idx) => {
                  const isActive = step === item.num;
                  const isDone = step > item.num;
                  return (
                    <div key={item.num} className="flex flex-1 items-center">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                            isActive || isDone
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {item.num}
                        </div>
                        <span
                          className={`mt-1.5 text-[11px] font-medium whitespace-nowrap ${
                            isActive || isDone
                              ? 'text-slate-900'
                              : 'text-slate-400'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      {idx < 2 && (
                        <div
                          className={`mx-2 mb-5 h-px flex-1 ${
                            step > item.num ? 'bg-indigo-600' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
                >
                  {errorMessage}
                </div>
              )}

              {step === 1 && (
                <>
                  <form onSubmit={handleSendCode} className="space-y-4">
                    <div>
                      <label
                        htmlFor="reg-email"
                        className="block text-xs font-medium text-slate-700"
                      >
                        {t('auth.emailLabel')}
                      </label>
                      <div className="relative mt-1.5">
                        <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          id="reg-email"
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder={t('auth.emailPlaceholder')}
                          className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting || !regEmail.trim()}
                      className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      {isSubmitting ? t('auth.sendingCode') : t('auth.getCode')}
                    </button>
                  </form>

                  <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200" />
                    <span className="text-xs text-slate-400">
                      {t('auth.orDivider')}
                    </span>
                    <div className="h-px flex-1 bg-slate-200" />
                  </div>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handleGoogleSignIn()}
                    className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                      />
                      <path
                        fill="#34A853"
                        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                      />
                    </svg>
                    <span>{t('auth.continueGoogle')}</span>
                  </button>
                </>
              )}

              {step === 2 && (
                <form onSubmit={handleCompleteRegister} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reg-code"
                      className="block text-xs font-medium text-slate-700"
                    >
                      {t('auth.codeLabel')}
                    </label>
                    <div className="relative mt-1.5">
                      <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reg-code"
                        type="text"
                        required
                        value={regCode}
                        onChange={(e) => setRegCode(e.target.value)}
                        placeholder={t('auth.codePlaceholder')}
                        className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block text-xs font-medium text-slate-700"
                    >
                      {t('auth.nameLabel')}
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder={t('auth.namePlaceholder')}
                        className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-medium text-slate-700"
                    >
                      {t('auth.passwordLabel')}
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="reg-password"
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder={t('auth.passwordPlaceholder')}
                        className="w-full rounded-lg border border-slate-200 py-2.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                    >
                      {t('auth.backStep')}
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {isSubmitting
                        ? t('auth.registering')
                        : t('auth.completeRegister')}
                    </button>
                  </div>
                </form>
              )}

              {step === 3 && (
                <div className="py-4 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">
                    {t('auth.doneTitle')}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500">
                    {t('auth.doneDesc')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/workspaces', { replace: true })}
                    className="mt-6 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
                  >
                    {t('auth.enterConsole')}
                  </button>
                </div>
              )}

              {step < 3 && (
                <p className="mt-6 text-center text-xs text-slate-500">
                  {t('auth.hasAccount')}{' '}
                  <Link
                    to="/login"
                    className="font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    {t('auth.goLogin')}
                  </Link>
                </p>
              )}
            </>
          )}
        </div>

        <div className="text-center text-xs text-slate-400">
          TenantOps Admin · Contract-First SaaS Harness
        </div>
      </div>
    </div>
  );
}
