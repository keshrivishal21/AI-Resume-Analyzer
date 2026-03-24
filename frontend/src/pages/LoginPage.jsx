import React from "react";
import toast from "react-hot-toast";
import { readApiResponse } from "../utils/api";

function AuthPage() {
  const [mode, setMode] = React.useState("login");
  const [submitting, setSubmitting] = React.useState(false);
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const isLogin = mode === "login";
  const modeHeading = isLogin ? "Welcome back" : "Create your account";
  const modeDescription = isLogin
    ? "Sign in to review past analyses and run new resume checks."
    : "Create an account to save ATS history and reopen results anytime.";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!isLogin && formData.password !== formData.confirm) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setSubmitting(true);

      if (isLogin) {
        const response = await fetch("/api/v1/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        });

        const payload = await readApiResponse(
          response,
          "Login failed. Please try again."
        );
        const token = payload?.accessToken;

        if (!token) {
          throw new Error("Login failed. Access token missing.");
        }

        localStorage.setItem("token", token);
        toast.success("Login successful");

        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 700);

        return;
      }

      const response = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      await readApiResponse(response, "Signup failed. Please try again.");
      toast.success("Signup successful");

      setMode("login");
      setFormData({
        name: "",
        email: formData.email,
        password: "",
        confirm: "",
      });
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 text-white/90">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-105 w-105 rounded-full bg-white/10 blur-3xl animate-[auth-float_10s_ease-in-out_infinite]" />
        <div className="absolute -bottom-44 -right-44 h-110 w-110 rounded-full bg-white/10 blur-3xl animate-[auth-float_12s_ease-in-out_infinite]" />

        <div className="absolute inset-0 opacity-70" aria-hidden="true">
          <span className="absolute left-[10%] top-[70%] h-4.5 w-4.5 rounded bg-white/10 animate-[auth-squares_11s_linear_infinite]" />
          <span className="absolute left-[25%] top-[30%] h-3 w-3 rounded bg-white/10 animate-[auth-squares_13s_linear_infinite]" />
          <span className="absolute left-[40%] top-[80%] h-5.5 w-5.5 rounded bg-white/10 animate-[auth-squares_10s_linear_infinite]" />
          <span className="absolute left-[55%] top-[20%] h-4.5 w-4.5 rounded bg-white/10 animate-[auth-squares_14s_linear_infinite]" />
          <span className="absolute left-[70%] top-[60%] h-3.5 w-3.5 rounded bg-white/10 animate-[auth-squares_12s_linear_infinite]" />
          <span className="absolute left-[82%] top-[35%] h-5 w-5 rounded bg-white/10 animate-[auth-squares_15s_linear_infinite]" />
          <span className="absolute left-[90%] top-[78%] h-2.5 w-2.5 rounded bg-white/10 animate-[auth-squares_9s_linear_infinite]" />
          <span className="absolute left-[15%] top-[15%] h-6 w-6 rounded bg-white/10 animate-[auth-squares_16s_linear_infinite]" />
        </div>
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-center justify-center px-4 py-10">
        <section className="w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-2xl backdrop-blur">
          <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr]">
            <aside className="hidden border-r border-white/10 bg-slate-950/30 p-10 text-left md:block">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 font-bold tracking-wide">
                  ATS
                </div>
                <div>
                  <div className="text-xl font-semibold text-white">
                    ATS Resume Analyzer
                  </div>
                  <div className="mt-1 text-sm leading-6 text-white/65">
                    Login or create an account to analyze resumes with ATS-style
                    scoring.
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-3 text-sm text-white/70">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  Upload resumes and compare them against any job description.
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  Keep every ATS result in one history view and reopen it later.
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                  Review required and preferred skill gaps without leaving the
                  dashboard.
                </div>
              </div>
            </aside>

            <main className="p-6 sm:p-8">
              <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  disabled={submitting}
                  className={`px-4 py-3 text-sm font-semibold tracking-wide transition ${
                    isLogin
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:text-white"
                  } disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  LOGIN
                </button>
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  disabled={submitting}
                  className={`px-4 py-3 text-sm font-semibold tracking-wide transition ${
                    !isLogin
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:text-white"
                  } disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  SIGNUP
                </button>
              </div>

              <div className="mt-5 overflow-hidden">
                <div
                  className={`flex w-[200%] transition-transform duration-500 ease-out ${
                    isLogin ? "translate-x-0" : "-translate-x-1/2"
                  }`}
                >
                  <form className="w-1/2 pr-3" onSubmit={onSubmit}>
                    <div className="text-left text-lg font-semibold text-white">
                      {modeHeading}
                    </div>
                    <div className="mt-1 text-left text-sm leading-6 text-white/60">
                      {modeDescription}
                    </div>
                    <div className="mt-4 space-y-4">
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Email
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Enter Email"
                          autoComplete="email"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Password
                        </div>
                        <input
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Enter Password"
                          autoComplete="current-password"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-extrabold tracking-wide text-slate-950 hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {submitting && isLogin ? "LOGGING IN..." : "LOGIN"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("signup")}
                          disabled={submitting}
                          className="rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-semibold tracking-wide text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          SIGNUP
                        </button>
                      </div>
                    </div>
                  </form>

                  <form className="w-1/2 pl-3" onSubmit={onSubmit}>
                    <div className="text-left text-lg font-semibold text-white">
                      {modeHeading}
                    </div>
                    <div className="mt-1 text-left text-sm leading-6 text-white/60">
                      {modeDescription}
                    </div>
                    <div className="mt-4 space-y-4">
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Full Name
                        </div>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Full Name"
                          autoComplete="name"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Email
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="Email"
                          autoComplete="email"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Password
                        </div>
                        <input
                          type="password"
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="Password"
                          autoComplete="new-password"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Confirm Password
                        </div>
                        <input
                          type="password"
                          name="confirm"
                          value={formData.confirm}
                          onChange={handleChange}
                          placeholder="Confirm Password"
                          autoComplete="new-password"
                          required
                          disabled={submitting}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10 disabled:cursor-not-allowed disabled:opacity-70"
                        />
                      </label>
                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs leading-5 text-white/55">
                        Use a strong password and confirm it once to avoid
                        signup typos.
                      </div>
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-extrabold tracking-wide text-slate-950 hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {submitting && !isLogin ? "CREATING..." : "SIGNUP"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("login")}
                          disabled={submitting}
                          className="rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-semibold tracking-wide text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          LOGIN
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </main>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AuthPage;
