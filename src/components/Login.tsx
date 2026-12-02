import React, { useState } from "react";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { authApi, setAuthSession } from "../api/client";
import { User } from "../api/types";
import { useLanguage } from "../i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

interface LoginProps {
  onAuthenticated: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onAuthenticated }) => {
  const { t } = useLanguage();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const response =
        mode === "login"
          ? await authApi.login(emailOrUsername, password)
          : await authApi.register(email, username, password);

      setAuthSession(response.access_token, response.user);
      onAuthenticated(response.user);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t("authFallbackError")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-alabaster flex flex-col justify-center items-center px-4 py-12 relative">
      {/* Top-Right Language Switcher */}
      <div className="absolute top-5 right-5">
        <LanguageToggle />
      </div>

      <div className="w-full max-w-md">
        {/* Editorial Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 border border-hairline text-xs text-stone tracking-widest uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5 text-sage-600" strokeWidth={1.5} />
            <span>{t("privateArchive")}</span>
          </div>
          <h1 className="font-serif text-5xl sm:text-6xl tracking-tight text-charcoal">
            FitForge
          </h1>
          <p className="mt-2.5 text-sm text-stone">{t("tagline")}</p>
        </div>

        {/* Minimalist Editorial Card */}
        <div className="bg-surface border border-hairline rounded-2xl p-7 sm:p-9 shadow-editorial">
          <div className="flex border-b border-hairline mb-7">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`pb-3 text-sm font-medium transition-colors mr-6 border-b-2 -mb-px ${
                mode === "login"
                  ? "border-charcoal text-charcoal"
                  : "border-transparent text-stone hover:text-charcoal"
              }`}
            >
              {t("signIn")}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                mode === "register"
                  ? "border-charcoal text-charcoal"
                  : "border-transparent text-stone hover:text-charcoal"
              }`}
            >
              {t("createAccount")}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl bg-red-50/80 border border-red-200/80 px-4 py-3 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === "login" ? (
              <div>
                <label
                  htmlFor="emailOrUsername"
                  className="block text-xs font-medium uppercase tracking-wider text-stone mb-2"
                >
                  {t("usernameOrEmail")}
                </label>
                <input
                  id="emailOrUsername"
                  type="text"
                  required
                  autoComplete="username"
                  value={emailOrUsername}
                  onChange={(e) => setEmailOrUsername(e.target.value)}
                  placeholder="alex or alex@fitforge.app"
                  className="w-full rounded-xl bg-alabaster border border-hairline px-4 py-3 text-sm text-charcoal placeholder:text-stone/50 focus:outline-none focus:border-charcoal transition-colors"
                />
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="registerEmail"
                    className="block text-xs font-medium uppercase tracking-wider text-stone mb-2"
                  >
                    {t("emailAddress")}
                  </label>
                  <input
                    id="registerEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@fitforge.app"
                    className="w-full rounded-xl bg-alabaster border border-hairline px-4 py-3 text-sm text-charcoal placeholder:text-stone/50 focus:outline-none focus:border-charcoal transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="registerUsername"
                    className="block text-xs font-medium uppercase tracking-wider text-stone mb-2"
                  >
                    {t("username")}
                  </label>
                  <input
                    id="registerUsername"
                    type="text"
                    required
                    minLength={3}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="alex"
                    className="w-full rounded-xl bg-alabaster border border-hairline px-4 py-3 text-sm text-charcoal placeholder:text-stone/50 focus:outline-none focus:border-charcoal transition-colors"
                  />
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-wider text-stone mb-2"
              >
                {t("password")}
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-alabaster border border-hairline px-4 py-3 text-sm text-charcoal placeholder:text-stone/50 focus:outline-none focus:border-charcoal transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-charcoal text-alabaster px-5 py-3.5 text-sm font-medium hover:bg-charcoal/90 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>{t("enteringArchive")}</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "login"
                      ? t("enterWardrobe")
                      : t("createWardrobe")}
                  </span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-stone/80 mt-6">
          {t("loginFooter")}
        </p>
      </div>
    </div>
  );
};
