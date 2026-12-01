import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
const GRADUATION_YEARS = [2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032];

interface SignUpFormState {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  collegeName: string;
  department: string;
  graduationYear: string;
}

type SignUpErrors = Partial<Record<keyof SignUpFormState | 'form', string>>;

export function SignUpPage() {
  const { theme, toggleTheme, registerAccount } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState<SignUpFormState>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    collegeName: '',
    department: '',
    graduationYear: '2027',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: keyof SignUpFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = (): SignUpErrors => {
    const nextErrors: SignUpErrors = {};

    if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (!PASSWORD_RULE.test(form.password)) {
      nextErrors.password = 'Use at least 8 characters including both a letter and a number.';
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (form.collegeName.trim().length < 2) {
      nextErrors.collegeName = 'Please enter your college or university name.';
    }

    if (form.department.trim().length < 2) {
      nextErrors.department = 'Please enter your department or branch.';
    }

    const gradYear = Number(form.graduationYear);
    if (!Number.isInteger(gradYear) || gradYear < 2020 || gradYear > 2035) {
      nextErrors.graduationYear = 'Please select a valid graduation year.';
    }

    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    setTimeout(() => {
      registerAccount({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        collegeName: form.collegeName.trim(),
        department: form.department.trim(),
        graduationYear: Number(form.graduationYear),
      });
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setSubmitting(false);
      navigate('/dashboard', { replace: true });
    }, 250);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800/80 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <Logo size="md" />
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Brand Value Panel (Desktop) */}
          <div className="hidden lg:block lg:col-span-5 space-y-6 pt-4 pr-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Navigate Your Career. Own Your Future.
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Create your student placement profile
            </h1>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Set up your academic profile in seconds to unlock personalized skill-gap benchmarks,
              AI resume feedback, curated learning roadmaps, and mock interview evaluations.
            </p>

            <div className="space-y-3 pt-2">
              {[
                'Tailored job matching aligned with your branch & stack',
                'Weekly study schedules synced with your graduation year',
                'Interactive analytics across resume and interview attempts',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <p className="font-semibold text-slate-900 dark:text-white">Demo Registration Mode</p>
              <p className="mt-1 leading-relaxed">
                Registration updates your local CareerPilot AI student profile for immediate access.
                Connect your Spring Boot + PostgreSQL authentication API for multi-user persistence.
              </p>
            </div>
          </div>

          {/* Sign Up Form Card */}
          <div className="lg:col-span-7">
            <div className="mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col items-start">
                <Link to="/" aria-label="CareerPilot AI home">
                  <Logo size="lg" />
                </Link>
                <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Create your account
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Fill in your academic and account details to launch your dashboard.
                </p>
              </div>

              {errors.form && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                  <span>{errors.form}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="signup-fullname"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Full name
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-fullname"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="Roshan Parveen"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'signup-fullname-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.fullName
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      />
                    </div>
                    {errors.fullName && (
                      <p id="signup-fullname-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="signup-email"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Email address
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="you@university.edu"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'signup-email-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.email
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p id="signup-email-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* College Name */}
                <div>
                  <label
                    htmlFor="signup-college"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    College name
                  </label>
                  <div className="relative mt-1.5">
                    <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="signup-college"
                      name="collegeName"
                      type="text"
                      autoComplete="organization"
                      value={form.collegeName}
                      onChange={(e) => updateField('collegeName', e.target.value)}
                      placeholder="National Institute of Technology, Bengaluru"
                      aria-invalid={Boolean(errors.collegeName)}
                      aria-describedby={errors.collegeName ? 'signup-college-error' : undefined}
                      className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                        errors.collegeName
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                      }`}
                    />
                  </div>
                  {errors.collegeName && (
                    <p id="signup-college-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.collegeName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Department */}
                  <div>
                    <label
                      htmlFor="signup-department"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Department
                    </label>
                    <div className="relative mt-1.5">
                      <GraduationCap className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-department"
                        name="department"
                        type="text"
                        value={form.department}
                        onChange={(e) => updateField('department', e.target.value)}
                        placeholder="Computer Science & Engineering"
                        aria-invalid={Boolean(errors.department)}
                        aria-describedby={errors.department ? 'signup-department-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.department
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      />
                    </div>
                    {errors.department && (
                      <p id="signup-department-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.department}
                      </p>
                    )}
                  </div>

                  {/* Graduation Year */}
                  <div>
                    <label
                      htmlFor="signup-grad-year"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Graduation year
                    </label>
                    <div className="relative mt-1.5">
                      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <select
                        id="signup-grad-year"
                        name="graduationYear"
                        value={form.graduationYear}
                        onChange={(e) => updateField('graduationYear', e.target.value)}
                        aria-invalid={Boolean(errors.graduationYear)}
                        aria-describedby={errors.graduationYear ? 'signup-grad-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.graduationYear
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      >
                        {GRADUATION_YEARS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.graduationYear && (
                      <p id="signup-grad-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.graduationYear}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Password */}
                  <div>
                    <label
                      htmlFor="signup-password"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(e) => updateField('password', e.target.value)}
                        placeholder="Min 8 chars, letter & number"
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? 'signup-password-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.password
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p id="signup-password-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.password}
                      </p>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label
                      htmlFor="signup-confirm-password"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Confirm password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={form.confirmPassword}
                        onChange={(e) => updateField('confirmPassword', e.target.value)}
                        placeholder="Re-enter password"
                        aria-invalid={Boolean(errors.confirmPassword)}
                        aria-describedby={errors.confirmPassword ? 'signup-confirm-error' : undefined}
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                          errors.confirmPassword
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-700'
                            : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p id="signup-confirm-error" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Create Account Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition-colors cursor-pointer"
                >
                  <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              {/* Login Link */}
              <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
