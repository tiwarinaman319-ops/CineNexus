"use client";

import {
  ANIME_ALIAS_PRESETS,
  buildAliasHandle,
  getStoredUserAlias,
  saveUserAlias,
} from "../lib/userAlias";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, User, Eye, EyeOff, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, isFirebaseConfigured } from "../lib/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  GoogleAuthProvider,
} from "firebase/auth";

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  if (code === "auth/unauthorized-domain") {
    return "This domain is not authorized in Firebase. Add it under Firebase Console → Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/popup-closed-by-user") {
    return "Google sign-in popup was closed before completing.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
    return "Invalid email or password.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (code === "auth/weak-password") {
    return "Password should be at least 6 characters.";
  }
  return (err as { message?: string })?.message || "An error occurred during authentication.";
}

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [selectedAliasId, setSelectedAliasId] = useState(ANIME_ALIAS_PRESETS[0].id);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      const stored = getStoredUserAlias();
      if (stored) {
        setFullName(stored.callName || "");
        setSelectedAliasId(stored.characterId || ANIME_ALIAS_PRESETS[0].id);
      }
    });

    if (!isFirebaseConfigured) {
      return () => {
        active = false;
      };
    }

    // Handle Google redirect sign-in result (used on mobile / when popups are blocked)
    getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          window.dispatchEvent(new Event("auth-state-changed"));
          router.replace("/");
        }
      })
      .catch((err) => {
        setError(formatAuthError(err));
      });

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        window.dispatchEvent(new Event("auth-state-changed"));
        router.replace("/");
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  const generatedHandle = buildAliasHandle(fullName, selectedAliasId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isFirebaseConfigured) {
      setError("Authentication is not configured in this environment.");
      return;
    }
    setLoading(true);
    try {
      const savedAlias = saveUserAlias(fullName, selectedAliasId);
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, {
          displayName: savedAlias.callName,
          photoURL: savedAlias.avatar,
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (fullName.trim()) {
          await updateProfile(cred.user, {
            displayName: savedAlias.callName,
            photoURL: savedAlias.avatar,
          }).catch(() => {});
        }
      }
      window.dispatchEvent(new Event("auth-state-changed"));
      router.replace("/");
    } catch (err: unknown) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    if (!isFirebaseConfigured) {
      setError("Authentication is not configured in this environment.");
      return;
    }
    setLoading(true);
    saveUserAlias(fullName, selectedAliasId);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });

    try {
      await signInWithPopup(auth, provider);
      window.dispatchEvent(new Event("auth-state-changed"));
      router.replace("/");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr: unknown) {
          setError(formatAuthError(redirectErr));
        }
      } else {
        setError(formatAuthError(err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center min-h-screen w-full px-4 sm:px-6 py-8 sm:py-12 overflow-y-auto overflow-x-hidden bg-[#07090f]">
      {/* Cyan-Violet-Magenta Ambient Glow */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute -top-[18%] -left-[12%] w-[65%] h-[65%] bg-cyan-500/15 blur-[160px] rounded-full mix-blend-screen" />
        <div className="absolute -bottom-[18%] -right-[12%] w-[65%] h-[65%] bg-pink-600/15 blur-[160px] rounded-full mix-blend-screen" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[40%] h-[40%] bg-purple-600/10 blur-[140px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md my-auto"
      >
        <div className="flex flex-col items-center mb-6">
          <Link href="/" className="group mb-3">
            <div className="w-24 h-24 rounded-3xl overflow-hidden border border-cyan-400/30 bg-[#0d1017] shadow-[0_0_45px_rgba(34,211,238,0.28)] group-hover:scale-105 transition-transform">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/cinenexus-logo.png"
                alt="CineNexus"
                className="w-full h-full object-cover"
              />
            </div>
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500/15 via-purple-500/15 to-pink-500/15 border border-cyan-400/30 text-cyan-200 mb-3">
            <Sparkles className="w-3 h-3 text-cyan-300" />
            Anime • Global Cinema • Live Sports
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-1.5 text-center">
            {isSignUp ? "Create Your Account" : "Welcome Back"}
          </h1>
          <p className="text-neutral-400 font-medium text-xs sm:text-sm text-center max-w-sm">
            {isSignUp
              ? "Sign up to sync your watchlist, watch history timestamps, and AI recommendations."
              : "Sign in to resume where you left off and sync your watchlist across devices."}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#0d1017]/85 border border-white/12 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.7)]">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs text-center">
              {error}
            </div>
          )}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Nickname + Anime Character Alias ID Picker */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                  What should we call you?
                </label>
                <span className="text-[10px] font-mono font-bold text-cyan-300">
                  ID: {generatedHandle}
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  type="text"
                  required={isSignUp}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your nickname (e.g. Naman)"
                  className="w-full bg-black/50 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider ml-1">
                Choose Your Anime Character Alias
              </label>
              <div className="grid grid-cols-4 gap-2">
                {ANIME_ALIAS_PRESETS.map((char) => {
                  const active = selectedAliasId === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => setSelectedAliasId(char.id)}
                      className={`p-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                        active
                          ? "bg-cyan-500/20 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.25)]"
                          : "bg-black/40 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className={`w-9 h-9 mx-auto rounded-lg overflow-hidden bg-gradient-to-br ${char.gradient} mb-1 flex items-center justify-center relative`}>
                        <span className="text-[11px] font-black text-white select-none">
                          {char.name.slice(0, 2).toUpperCase()}
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={char.avatar}
                          alt={char.name}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="w-full h-full object-cover absolute inset-0"
                        />
                      </div>
                      <span className="block text-[9px] font-bold text-white truncate">
                        {char.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider ml-1">Email</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-black/50 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-neutral-500" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/50 border border-white/10 rounded-xl py-2.5 pl-11 pr-10 text-xs text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-500 hover:text-neutral-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-3 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 hover:opacity-95 text-white font-black rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_25px_rgba(34,211,238,0.28)] text-xs group disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Processing..." : isSignUp ? "Create Free Account" : "Sign In with Email"}
              {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center text-[10px]">
                <span className="bg-[#0d1017] px-3 text-neutral-500 font-semibold uppercase tracking-wider rounded-full">
                  Or continue with
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-white/[0.04] border border-white/15 rounded-xl hover:bg-white/10 hover:border-cyan-400/40 transition-all text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                {loading ? "Connecting to Google..." : "Continue with Google"}
              </button>
            </div>
          </div>
        </div>

        <p className="text-center mt-6 text-neutral-400 text-xs font-medium">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setError("");
              setIsSignUp(!isSignUp);
            }}
            className="text-cyan-300 hover:text-pink-300 transition-colors font-bold ml-1 cursor-pointer"
          >
            {isSignUp ? "Sign in instead" : "Sign up now"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}
