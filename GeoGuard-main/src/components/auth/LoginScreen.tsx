import React, { useState, useEffect } from 'react';
import { User, DemoAccount } from '../../types/auth';
import { DEMO_ACCOUNTS } from '../../services/authService';
import { Shield, Lock, Mail, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight, UserCheck, Key, HelpCircle, Smartphone, RefreshCw, ShieldCheck } from 'lucide-react';
import { ProvenanceBadge } from '../common/ProvenanceBadge';

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [loginStep, setLoginStep] = useState<1 | 2>(1);
  const [selectedDemo, setSelectedDemo] = useState<DemoAccount>(DEMO_ACCOUNTS[2]);
  const [emailInput, setEmailInput] = useState(DEMO_ACCOUNTS[2].user.email);
  const [passwordInput, setPasswordInput] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Step 2 OTP State
  const DEMO_OTP = '849201';
  const [otpInput, setOtpInput] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);

  useEffect(() => {
    let timer: any;
    if (loginStep === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [loginStep, countdown]);

  const handleSelectDemo = (demo: DemoAccount) => {
    setSelectedDemo(demo);
    setEmailInput(demo.user.email);
    setPasswordInput('demo123');
    setErrorMessage('');
    setLoginStep(2);
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!emailInput.trim()) {
      setErrorMessage('Please enter an official Email ID or Official Registry Number.');
      return;
    }
    if (!passwordInput) {
      setErrorMessage('Please enter your security authentication passcode.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setLoginStep(2);
      setCountdown(60);
      setOtpInput('');
    }, 400);
  };

  const handleStep2Submit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');

    if (otpInput.replace(/\D/g, '') !== DEMO_OTP) {
      setErrorMessage(`Invalid 6-digit verification code. Enter demo OTP: ${DEMO_OTP}`);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(selectedDemo.user);
    }, 600);
  };

  const handleAutoFillOtp = () => {
    setOtpInput(DEMO_OTP);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen w-screen bg-[#f4f6fc] text-slate-900 flex flex-col justify-between p-4 sm:p-6 lg:p-8 select-none relative overflow-y-auto font-sans">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#0284c7_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      {/* Top Header */}
      <div className="flex items-center justify-between z-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-sky-500 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="font-display font-extrabold text-xl tracking-tight text-slate-900">GeoGuard</span>
            <span className="text-[10px] ml-2 px-2 py-0.5 rounded bg-brand-50 text-brand-700 font-bold border border-brand-200">
              SIH26191
            </span>
          </div>
        </div>

        <ProvenanceBadge tag="Simulated / Demo Data" />
      </div>

      {/* Main Authentication Box & Demo Grid */}
      <div className="max-w-7xl mx-auto w-full my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start z-10">
        {/* Left: 2-Step Login Form */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <h1 className="font-display font-extrabold text-2xl text-slate-900 tracking-tight">
                {loginStep === 1 ? 'Official Portal Sign In' : '2-Factor Authentication'}
              </h1>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-brand-50 text-brand-700 border border-brand-200">
                Step {loginStep} of 2
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Ministry of Home Affairs — Hazard Red Zones & Carrying Capacity Decision System.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: CREDENTIALS */}
          {loginStep === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Official Email ID / Officer Reg No:
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="e.g. collector.vizag@ap.gov.in"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Security Passcode:
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-10 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span>Remember session</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-brand-600 font-semibold hover:underline"
                >
                  Forgot passcode?
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Session encrypted under MHA Cyber-Security Protocol v4.2.</span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white font-bold text-xs shadow-lg shadow-brand-600/20 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Proceed to 2FA Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: 2FA OTP */}
          {loginStep === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-4 text-xs">
              <div className="p-3.5 bg-brand-50 border border-brand-200 rounded-xl space-y-1">
                <div className="flex items-center space-x-2 text-brand-800 font-bold text-xs">
                  <Smartphone className="w-4 h-4 text-brand-600" />
                  <span>2FA Code Sent to Official Device (+91 98*** **890)</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Target Seat: <strong className="text-slate-900 font-bold">{selectedDemo.user.name}</strong> ({selectedDemo.user.roleTitle})
                </p>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
                <span className="text-xs text-amber-900 font-medium">
                  Demo 2FA OTP: <strong className="font-mono text-base font-extrabold">{DEMO_OTP}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleAutoFillOtp}
                  className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] transition shadow-sm"
                >
                  Auto-Fill Code
                </button>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Enter 6-Digit Verification Code:
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="849201"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-base font-mono font-bold tracking-widest text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Code expires in: <strong className="font-mono text-slate-700">{countdown}s</strong></span>
                <button
                  type="button"
                  onClick={() => setCountdown(60)}
                  className="text-brand-600 font-semibold flex items-center space-x-1 hover:underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Resend code</span>
                </button>
              </div>

              <div className="flex items-center space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setLoginStep(1)}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white font-bold text-xs shadow-lg shadow-brand-600/20 transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Verify & Authorize Session</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right: Demo Role Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center space-x-2 font-display">
              <UserCheck className="w-4 h-4 text-brand-600" />
              <span>Select Demo Persona (10 Official Portals)</span>
            </h2>
            <span className="text-xs text-slate-500 font-mono">Flagship: Visakhapatnam District</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DEMO_ACCOUNTS.map((account) => {
              const isSelected = selectedDemo.user.id === account.user.id;
              return (
                <div
                  key={account.user.id}
                  onClick={() => handleSelectDemo(account)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/40 shadow-md'
                      : 'bg-white border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-bold text-xs text-slate-900 block">{account.user.name}</span>
                      <span className="text-[10px] font-semibold text-brand-600 block">
                        {account.user.roleTitle}
                      </span>
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />}
                  </div>

                  <p className="text-[10px] text-slate-600 line-clamp-2 leading-tight">
                    {account.description}
                  </p>

                  <div className="text-[9px] text-slate-500 font-mono pt-1 border-t border-slate-100 flex justify-between">
                    <span>{account.user.jurisdiction}</span>
                    <span className="text-slate-400 font-bold">{account.user.email}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Forgot Passcode Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <HelpCircle className="w-4 h-4 text-brand-500" />
              <span>Passcode Reset Instructions</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              For demo testing, enter passcode <strong className="text-brand-600">demo123</strong> and demo OTP <strong className="text-brand-600">849201</strong> or select any demo persona card to auto-fill.
            </p>
            <button
              onClick={() => setShowForgotModal(false)}
              className="w-full py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold hover:bg-slate-200 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Footer Disclaimer */}
      <div className="text-center text-[11px] text-slate-500 z-10 py-2 border-t border-slate-200">
        GeoGuard Prototype • Smart India Hackathon Problem Statement SIH26191 (Ministry of Home Affairs) • Prototype Output
      </div>
    </div>
  );
};
