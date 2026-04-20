"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Hash, ArrowLeft, Loader2, ShieldCheck, Mail } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useLoading } from "@/lib/loading-context";
import { LoadingOverlay } from "@/components/LoadingOverlay";
import mascotCat from "@/public/assets/mascot-cat.png";
import loginBg from "@/public/assets/login-bg.jpg";
import Image from "next/image";

const RESEND_COOLDOWN = 30;
const MAX_ATTEMPTS = 3;
const OTP_LENGTH = 6;

function LoginPage() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error") ?? "";
  const { isAuthenticated, role, isLoading: authLoading } = useAuth();
  const { setLoading } = useLoading();
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<"id" | "otp">("id");
  const [schoolId, setSchoolId] = useState("");
  const [resolvedEmail, setResolvedEmail] = useState("");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [resendTimer, setResendTimer] = useState(0);
  const [loading, setLoadingState] = useState(false);
  const [error, setError] = useState(
    errorParam === "not_invited"
      ? "You are not invited to this platform. Contact your school admin."
      : errorParam === "auth_callback_failed"
        ? "Sign in failed. Please try again."
        : "",
  );
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && role) {
      const dest =
        role === "superadmin"
          ? "/admin-portal"
          : role === "admin"
            ? "/school-admin"
            : role === "teacher"
              ? "/admin"
              : "/dashboard";
      router.replace(dest);
    }
  }, [authLoading, isAuthenticated, role, router]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [resendTimer]);

  const handleSendOtp = useCallback(async () => {
    const trimmedId = schoolId.trim().toUpperCase();
    if (!trimmedId) return;
    setLoadingState(true);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolUserId: trimmedId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send OTP");
        return;
      }

      setResolvedEmail(data.email);
      setMaskedEmail(data.maskedEmail);
      setStep("otp");
      setResendTimer(RESEND_COOLDOWN);
      setAttempts(0);
      setLocked(false);
      setOtp(Array(OTP_LENGTH).fill(""));
      toast.success("Verification code sent to your email.");
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoadingState(false);
      setLoading(false);
    }
  }, [schoolId]);

  const handleVerifyOtp = useCallback(async () => {
    const code = otp.join("");
    if (code.length !== OTP_LENGTH || locked) return;
    setLoadingState(true);
    setLoading(true);
    setError("");
    try {
      const { data: verifyData, error: verifyErr } =
        await supabase.auth.verifyOtp({
          email: resolvedEmail,
          token: code,
          type: "email",
        });

      if (verifyErr) {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        if (newAttempts >= MAX_ATTEMPTS) {
          setLocked(true);
          setError("Too many incorrect attempts. Request a new code.");
        } else {
          setError(
            `Incorrect code. ${MAX_ATTEMPTS - newAttempts} attempt${MAX_ATTEMPTS - newAttempts === 1 ? "" : "s"} remaining.`,
          );
        }
        setOtp(Array(OTP_LENGTH).fill(""));
        setTimeout(() => otpRefs.current[0]?.focus(), 50);
        return;
      }

      // OTP verified — call post-login to set up profile/role
      const user = verifyData.user;
      if (!user) {
        setError("Login failed. Please try again.");
        return;
      }

      const postRes = await fetch("/api/post-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, email: user.email }),
      });
      const postData = await postRes.json();

      if (!postRes.ok) {
        if (postData.error === "not_invited") {
          await supabase.auth.signOut();
          setError(
            "You are not invited to this platform. Contact your school admin.",
          );
          setStep("id");
        } else {
          setError(postData.error || "Setup failed. Please try again.");
        }
        return;
      }

      // Redirect based on role from post-login response
      const role = postData.role;
      const dest =
        role === "superadmin"
          ? "/admin-portal"
          : role === "admin"
            ? "/school-admin"
            : role === "teacher"
              ? "/admin"
              : "/dashboard";
      router.replace(dest);
    } catch (err: any) {
      setError(err.message || "Verification failed");
    } finally {
      setLoadingState(false);
      setLoading(false);
    }
  }, [otp, resolvedEmail, attempts, locked]);

  const handleResend = useCallback(async () => {
    setLoadingState(true);
    setLoading(true);
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schoolUserId: schoolId.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to resend");
        return;
      }
      setResendTimer(RESEND_COOLDOWN);
      setAttempts(0);
      setLocked(false);
      setOtp(Array(OTP_LENGTH).fill(""));
      setError("");
      toast.success("New code sent!");
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: any) {
      toast.error(err.message || "Failed to resend");
    } finally {
      setLoadingState(false);
      setLoading(false);
    }
  }, [schoolId]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < OTP_LENGTH - 1) otpRefs.current[index + 1]?.focus();
    if (
      newOtp.every((d) => d !== "") &&
      newOtp.join("").length === OTP_LENGTH
    ) {
      setTimeout(() => handleVerifyOtp(), 50);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  if (authLoading) return <LoadingOverlay show />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-0 md:p-4 relative">
      <Image
        src={loginBg}
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
        fill
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

      <div className="relative z-10 w-full max-w-[400px] flex flex-col items-center px-6">
        <div className="w-full p-6 animate-fade-up rounded-2xl bg-card/95 backdrop-blur-xl border border-border shadow-xl">
          <div className="flex justify-center mb-4">
            <Image
              src={mascotCat}
              alt=""
              className="w-20 h-20 object-contain animate-float drop-shadow-lg"
            />
          </div>

          <h1 className="font-display text-2xl font-bold text-card-foreground text-center mb-1">
            {step === "id" ? "Welcome Back" : "Enter Your Code"}
          </h1>
          <p className="text-muted-foreground text-xs text-center mb-6">
            {step === "id" ? (
              "Enter your School ID to sign in"
            ) : (
              <span className="flex items-center justify-center gap-1.5">
                <Mail size={11} /> Code sent to{" "}
                <strong className="text-card-foreground">{maskedEmail}</strong>
              </span>
            )}
          </p>

          {step === "id" && (
            <div className="space-y-4">
              <div className="relative">
                <Hash
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  type="text"
                  value={schoolId}
                  onChange={(e) => {
                    setSchoolId(e.target.value.toUpperCase());
                    setError("");
                  }}
                  placeholder="MWE-2025-0001"
                  className="w-full h-14 pl-9 pr-4 rounded-xl bg-muted border border-border text-card-foreground text-sm font-mono tracking-widest focus:outline-none focus:border-brand transition-colors uppercase"
                  onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                  disabled={loading}
                  autoFocus
                />
              </div>
              {error && (
                <p className="text-destructive text-xs text-center">{error}</p>
              )}
              <button
                onClick={handleSendOtp}
                disabled={!schoolId.trim() || loading}
                className="w-full py-3.5 rounded-xl font-semibold text-sm btn-shimmer text-primary-foreground btn-press flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} />
                )}
                {loading ? "Looking up..." : "Continue"}
              </button>
            </div>
          )}

          {step === "otp" && (
            <div className="space-y-5">
              {/* 8 OTP boxes — 2 groups of 4 with a divider gap */}
              <div className="flex items-center justify-center gap-1 w-full overflow-hidden">
                {otp.slice(0, 3).map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      otpRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    disabled={loading || locked}
                    className={`w-9 h-11 min-w-0 rounded-lg text-center text-base font-bold font-mono border transition-colors focus:outline-none ${
                      digit
                        ? "border-brand bg-brand/10 text-brand"
                        : "border-border bg-muted text-card-foreground"
                    } ${locked ? "opacity-50" : ""} focus:border-brand`}
                  />
                ))}
                <span className="text-muted-foreground text-lg font-light shrink-0">
                  ·
                </span>
                {otp.slice(3).map((digit, i) => (
                  <input
                    key={i + 3}
                    ref={(el) => {
                      otpRefs.current[i + 3] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i + 3, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i + 3, e)}
                    disabled={loading || locked}
                    className={`w-9 h-11 min-w-0 rounded-lg text-center text-base font-bold font-mono border transition-colors focus:outline-none ${
                      digit
                        ? "border-brand bg-brand/10 text-brand"
                        : "border-border bg-muted text-card-foreground"
                    } ${locked ? "opacity-50" : ""} focus:border-brand`}
                  />
                ))}
              </div>

              {error && (
                <p className="text-destructive text-xs text-center">{error}</p>
              )}

              {!locked && (
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.join("").length !== OTP_LENGTH || loading}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm btn-shimmer text-primary-foreground btn-press flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <ShieldCheck size={16} />
                  )}
                  {loading ? "Verifying..." : "Verify Code"}
                </button>
              )}

              <div className="text-center">
                {resendTimer > 0 && !locked ? (
                  <p className="text-muted-foreground text-xs">
                    Resend in{" "}
                    <span className="text-card-foreground font-medium">
                      {resendTimer}s
                    </span>
                  </p>
                ) : (
                  <button
                    onClick={locked ? handleResend : handleResend}
                    disabled={loading}
                    className="text-brand text-xs font-medium hover:text-brand-light transition-colors disabled:opacity-50"
                  >
                    {locked ? "Request new code" : "Resend code"}
                  </button>
                )}
              </div>

              <button
                onClick={() => {
                  setStep("id");
                  setOtp(Array(OTP_LENGTH).fill(""));
                  setError("");
                  setLocked(false);
                }}
                className="flex items-center justify-center gap-1 w-full text-muted-foreground text-xs hover:text-card-foreground transition-colors btn-press"
                disabled={loading}
              >
                <ArrowLeft size={14} /> Use a different School ID
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPageWrapper() {
  return (
    <Suspense fallback={<LoadingOverlay show />}>
      <LoginPage />
    </Suspense>
  );
}
