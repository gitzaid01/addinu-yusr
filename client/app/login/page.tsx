"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TopBanner from "@/app/components/Home/TopBanner";
import Header from "@/app/components/Home/Header";
import Footer from "@/app/components/Home/Footer";
import { authService } from "@/lib/api";

function PasswordEyeButton({
  shown,
  onToggle,
  label,
}: {
  shown: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#166236] p-1 cursor-pointer"
    >
      {shown ? (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
          />
        </svg>
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      )}
    </button>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"LOGIN" | "REGISTER" | "FORGOT">("LOGIN");
  const [role, setRole] = useState<"STUDENT" | "ADMIN">("STUDENT");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  // Forgot Password state
  const [resetStep, setResetStep] = useState<"REQUEST" | "VERIFY">("REQUEST");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetPreviewCode, setResetPreviewCode] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFillAdminCredentials = () => {
    setEmail("admin@tawtheeq.edu");
    setPassword("AdminPassword123!");
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      if (mode === "LOGIN") {
        const res = await authService.login({
          email: email.trim(),
          password: password.trim(),
        });

        if (role === "ADMIN" && res.user.role !== "ADMIN") {
          setErrorMsg("This account is registered as a STUDENT. Redirecting to Student Console...");
          setTimeout(() => router.push("/dashboard"), 1200);
          return;
        }

        const redirectParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("redirect")
            : null;

        if (res.user.role === "ADMIN") {
          router.push(redirectParam || "/admin");
        } else {
          router.push(redirectParam || "/dashboard");
        }
      } else if (mode === "REGISTER") {
        const res = await authService.register({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          role,
          phone: phone.trim() || undefined,
        });

        const redirectParam =
          typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("redirect")
            : null;

        if (res.user.role === "ADMIN") {
          router.push(redirectParam || "/admin");
        } else {
          router.push(redirectParam || "/dashboard");
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setResetPreviewCode(null);

    try {
      const res = await authService.forgotPassword(email.trim());
      setSuccessMsg(res.message);
      if (res.resetCode) {
        setResetPreviewCode(res.resetCode);
      }
      setResetStep("VERIFY");
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to initiate password reset.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.trim().length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg("New password and confirmation do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({
        email: email.trim(),
        token: resetCode.trim(),
        newPassword: newPassword.trim(),
      });
      setSuccessMsg(res.message);
      setPassword("");
      setResetCode("");
      setNewPassword("");
      setConfirmNewPassword("");
      setResetPreviewCode(null);
      setResetStep("REQUEST");
      setMode("LOGIN");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14241c] font-sans antialiased flex flex-col selection:bg-[#166236] selection:text-white">
      <TopBanner />
      <Header />

      <div className="bg-[#faf8f5] border-b border-[#e6e0d4] px-4 md:px-8 py-3 flex justify-between items-center font-sans text-xs text-gray-700">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-[#166236]">Addinu Yusr Portal // Secure Access</span>
        </div>
        <div className="text-[11px] text-gray-500 font-medium">
          <span>Encrypted Session</span>
        </div>
      </div>

      <section className="p-4 md:p-12 flex-1 flex items-center justify-center bg-[#faf8f5]">
        <div className="w-full max-w-md border border-[#e6e0d4] rounded-3xl bg-white p-6 md:p-8 shadow-xs font-sans overflow-hidden">
          {/* Header Banner */}
          <div className="bg-[#166236] text-white p-4 -mx-6 -mt-6 md:-mx-8 md:-mt-8 mb-6 flex justify-between items-center">
            <span className="font-serif font-bold text-xs uppercase tracking-wider">
              {mode === "FORGOT"
                ? "Reset Portal Password"
                : mode === "LOGIN"
                ? role === "ADMIN"
                  ? "Admin Scholar Authentication"
                  : "Student Portal Login"
                : "New Student Registration"}
            </span>
            <span className="bg-[#14241c] text-white text-[10px] px-2.5 py-0.5 font-bold rounded-full shadow-xs">
              {mode === "FORGOT" ? "RECOVERY" : role}
            </span>
          </div>

          {/* Mode Tabs: LOGIN vs REGISTER */}
          {mode !== "FORGOT" && (
            <div className="flex border border-gray-200 rounded-xl p-1 bg-gray-50 mb-4 gap-1">
              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 text-center text-xs font-bold uppercase transition-all rounded-lg cursor-pointer ${
                  mode === "LOGIN" ? "bg-[#166236] text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                LOGIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("REGISTER");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2 text-center text-xs font-bold uppercase transition-all rounded-lg cursor-pointer ${
                  mode === "REGISTER" ? "bg-[#166236] text-white shadow-xs" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                REGISTER
              </button>
            </div>
          )}

          {/* Role Check / Selector Tabs */}
          {mode !== "FORGOT" && (
            <div className="mb-4">
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1.5">
                LOGIN AS / PORTAL ACCESS ROLE
              </label>
              <div className="flex border border-gray-200 rounded-xl p-1 bg-gray-50 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setRole("STUDENT");
                    setErrorMsg(null);
                  }}
                  className={`flex-1 py-2 text-[11px] font-bold uppercase transition-all rounded-lg cursor-pointer ${
                    role === "STUDENT"
                      ? "bg-[#166236] text-white shadow-xs font-extrabold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  STUDENT
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole("ADMIN");
                    setErrorMsg(null);
                  }}
                  className={`flex-1 py-2 text-[11px] font-bold uppercase transition-all rounded-lg cursor-pointer ${
                    role === "ADMIN"
                      ? "bg-[#166236] text-white shadow-xs font-extrabold"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  ADMIN SCHOLAR
                </button>
              </div>
            </div>
          )}

          {/* Admin Helper Box in Login Mode */}
          {role === "ADMIN" && mode === "LOGIN" && (
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3.5 text-[11px] mb-4 space-y-1.5 shadow-xs">
              <div className="flex justify-between items-center">
                <span className="font-extrabold text-[#166236]">DEFAULT ADMIN CREDENTIALS</span>
                <button
                  type="button"
                  onClick={handleFillAdminCredentials}
                  className="bg-[#166236] hover:bg-[#124f2b] text-white rounded-lg px-2.5 py-1 text-[10px] font-extrabold cursor-pointer transition-all shadow-xs"
                >
                  ⚡ AUTO-FILL
                </button>
              </div>
              <div className="text-[10px] text-gray-600 leading-tight">
                Email: <span className="font-bold text-gray-900">admin@tawtheeq.edu</span>
                <br />
                Password: <span className="font-bold text-gray-900">AdminPassword123!</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-3 text-xs mb-4 font-semibold">
              ⚠️ {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-[#166236] rounded-xl p-3 text-xs mb-4 font-semibold">
              ✓ {successMsg}
            </div>
          )}

          {mode === "FORGOT" ? (
            <div className="space-y-4">
              {resetStep === "REQUEST" ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Enter your registered email address to receive a one-time verification code to reset your password.
                  </p>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      REGISTERED EMAIL
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.com"
                      className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#166236] text-white rounded-xl py-3.5 font-extrabold text-xs uppercase tracking-wider hover:bg-[#124f2b] shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "SENDING CODE..." : "SEND VERIFICATION CODE ->"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-4">
                  {resetPreviewCode && (
                    <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs">
                      One-time verification code: <strong className="font-mono text-sm">{resetPreviewCode}</strong>
                    </div>
                  )}
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      VERIFICATION CODE
                    </label>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      NEW PASSWORD
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 pr-10 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all"
                      />
                      <PasswordEyeButton
                        shown={showNewPassword}
                        onToggle={() => setShowNewPassword((p) => !p)}
                        label={showNewPassword ? "Hide new password" : "Show new password"}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                      CONFIRM NEW PASSWORD
                    </label>
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#166236] text-white rounded-xl py-3.5 font-extrabold text-xs uppercase tracking-wider hover:bg-[#124f2b] shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? "UPDATING PASSWORD..." : "RESET PASSWORD ->"}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setResetStep("REQUEST");
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full text-center text-xs font-bold text-[#166236] hover:underline pt-2 cursor-pointer"
              >
                ← Back to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "REGISTER" && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g. Zayd Ibn Thabit"
                    className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                  INSTITUTIONAL EMAIL
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === "ADMIN" ? "admin@tawtheeq.edu" : "student@example.com"}
                  className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] font-bold text-gray-500 uppercase">
                    SECURITY PASSWORD
                  </label>
                  {mode === "LOGIN" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("FORGOT");
                        setResetStep("REQUEST");
                        setErrorMsg(null);
                        setSuccessMsg(null);
                      }}
                      className="text-[11px] font-bold text-[#166236] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 pr-10 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
                  />
                  <PasswordEyeButton
                    shown={showPassword}
                    onToggle={() => setShowPassword((p) => !p)}
                    label={showPassword ? "Hide password" : "Show password"}
                  />
                </div>
              </div>

              {mode === "REGISTER" && (
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    PHONE (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+966 50 000 0000"
                    className="w-full bg-gray-50/60 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-[#166236] focus:ring-2 focus:ring-[#166236]/20 transition-all shadow-xs"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#166236] text-white rounded-xl py-3.5 font-extrabold text-xs uppercase tracking-wider hover:bg-[#124f2b] shadow-sm hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
              >
                {loading
                  ? "AUTHENTICATING..."
                  : mode === "LOGIN"
                  ? role === "ADMIN"
                    ? "ENTER ADMIN CONSOLE ->"
                    : "ENTER STUDENT CONSOLE ->"
                  : "CREATE ACCOUNT ->"}
              </button>

              {mode === "LOGIN" && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("FORGOT");
                      setResetStep("REQUEST");
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-xs font-bold text-[#166236] hover:underline cursor-pointer"
                  >
                    Forgot Password? Reset it here
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
