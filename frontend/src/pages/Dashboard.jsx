import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { readApiResponse } from "../utils/api";

const API_BASE_URL = "/api/v1";

const safeList = (value) => (Array.isArray(value) ? value : []);

function Dashboard() {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [panel, setPanel] = useState("analyze");
  const [historyItems, setHistoryItems] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const formatNumber = (value, digits = 2) => {
    const num = Number(value);
    return Number.isFinite(num) ? num.toFixed(digits) : "-";
  };

  const formatPercent = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "-";
    const pct = Math.max(0, Math.min(100, num * 100));
    return `${pct.toFixed(0)}%`;
  };

  const getAtsScoreClass = (value) => {
    const num = Number(value);

    if (num > 70) return "text-emerald-300";
    if (num > 50) return "text-yellow-300";
    return "text-red-300";
  };

  const formatDateTime = (value) => {
    if (!value) return "Unknown";

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(parsed);
    }

    return String(value).replace("T", " ");
  };

  const formatExperience = (yearsValue, requiredValue) => {
    const years = Number(yearsValue);
    const required = Number(requiredValue);

    if (!Number.isFinite(years)) return "-";

    if (Number.isFinite(required) && required > 0) {
      return `${years} / ${required} years`;
    }

    return `${years} years`;
  };

  const buildSummaryCards = (source) =>
    [
      {
        label: "Required Match",
        value: formatPercent(source?.skill_score),
        accentClass:
          "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
      },
      {
        label: "Preferred Match",
        value: formatPercent(source?.preferred_skill_score),
        accentClass: "border-cyan-300/20 bg-cyan-300/10 text-cyan-200",
      },
      {
        label: "Keyword Match",
        value: formatPercent(source?.keyword_score),
        accentClass: "border-amber-300/20 bg-amber-300/10 text-amber-200",
      },
      {
        label: "Semantic Match",
        value: formatPercent(source?.semantic_score),
        accentClass: "border-sky-300/20 bg-sky-300/10 text-sky-200",
      },
    ].filter((item) => item.value !== "-");

  const renderSkillPills = (skills, emptyLabel, className) => {
    const items = safeList(skills);

    if (items.length === 0) {
      return <span className="text-sm text-white/60">{emptyLabel}</span>;
    }

    return items.map((skill, index) => (
      <span key={`${skill}-${index}`} className={className}>
        {skill}
      </span>
    ));
  };

  const renderSkillSectionCard = ({
    title,
    description,
    matchedSkills,
    missingSkills,
    matchedEmptyLabel,
    missingEmptyLabel,
    matchedClassName,
    missingClassName,
  }) => {
    const matchedItems = safeList(matchedSkills);
    const missingItems = safeList(missingSkills);

    return (
      <div className="rounded-xl border border-white/10 bg-slate-950/20 p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">{title}</h3>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white/60">
            {matchedItems.length} matched
          </span>
        </div>
        <p className="mt-1 text-sm text-white/55">{description}</p>
        <div className="mt-4">
          <div className="text-xs font-medium uppercase tracking-wide text-white/55">
            Matched
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {renderSkillPills(
              matchedItems,
              matchedEmptyLabel,
              matchedClassName
            )}
          </div>
        </div>
        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-medium uppercase tracking-wide text-white/55">
              Missing
            </div>
            <span className="text-xs text-white/45">
              {missingItems.length} gap{missingItems.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {renderSkillPills(
              missingItems,
              missingEmptyLabel,
              missingClassName
            )}
          </div>
        </div>
      </div>
    );
  };

  const handleSessionExpired = () => {
    toast.error("Session expired. Please login again.");
    localStorage.removeItem("token");
    setTimeout(() => {
      window.location.href = "/";
    }, 700);
  };

  const fetchHistory = async ({ silent = false } = {}) => {
    const token = localStorage.getItem("token");

    if (!token) {
      if (!silent) {
        toast.error("Please login again");
      }
      window.location.href = "/";
      return;
    }

    try {
      if (!silent) {
        setHistoryLoading(true);
        setHistoryError("");
      }

      const res = await fetch(`${API_BASE_URL}/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }

      const payload = await readApiResponse(
        res,
        "Unable to load history right now."
      );
      setHistoryItems(safeList(payload));
      setHistoryLoaded(true);
      setHistoryError("");
    } catch (err) {
      console.error(err);
      if (!silent) {
        setHistoryError(err.message || "Unable to load history right now.");
        toast.error(err.message || "Unable to load history right now.");
      }
    } finally {
      if (!silent) {
        setHistoryLoading(false);
      }
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/";
    }
  }, []);

  const openPanel = (nextPanel) => {
    setPanel(nextPanel);

    if (nextPanel === "history" && !historyLoaded) {
      void fetchHistory();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      toast.error("Please upload resume");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Please login again");
      setTimeout(() => {
        window.location.href = "/";
      }, 700);
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jobDescription", jobDescription);
    formData.append("jobRole", jobRole);

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/resume/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (res.status === 401) {
        handleSessionExpired();
        return;
      }

      const payload = await readApiResponse(
        res,
        "Resume analysis failed. Please try again."
      );

      setResult(payload);
      setPanel("results");
      void fetchHistory({ silent: true });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Resume analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  const clearSelectedFile = () => {
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const currentResult = result?.data ?? result;
  const scoreClass = getAtsScoreClass(currentResult?.ats_score);
  const selectedFileName = file?.name ?? "";

  const experienceYears = Number(currentResult?.experience_years);
  const experienceRequired = Number(currentResult?.experience_required);

  const requiredMatchedSkills = safeList(currentResult?.required_skills_matched);
  const requiredMissingSkills = safeList(currentResult?.required_skills_missing);
  const preferredMatchedSkills = safeList(currentResult?.preferred_skills_matched);
  const preferredMissingSkills = safeList(currentResult?.preferred_skills_missing);
  const recommendations = safeList(currentResult?.recommendations);
  const summaryCards = buildSummaryCards(currentResult);

  return (
    <div className="fixed inset-0 overflow-y-auto bg-slate-950 text-white/90">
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

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl items-start justify-center px-4 py-10 sm:py-12">
        <section className="w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-2xl backdrop-blur">
          <header className="flex flex-col gap-3 border-b border-white/10 bg-slate-950/30 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-white sm:text-3xl">
                ATS Dashboard
              </h1>
              <p className="mt-1 text-sm leading-6 text-white/65">
                Upload a resume, review the latest score, and revisit prior
                analyses.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-sm font-semibold tracking-wide text-white hover:bg-white/15"
            >
              Logout
            </button>
          </header>

          <main className="p-6 sm:p-8">
            <div className="mx-auto w-full max-w-3xl">
              <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-white/10 bg-white/5">
                <button
                  type="button"
                  onClick={() => openPanel("analyze")}
                  className={`px-4 py-3 text-sm font-semibold tracking-wide transition ${
                    panel === "analyze"
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  ANALYZE
                </button>
                <button
                  type="button"
                  onClick={() => openPanel("results")}
                  className={`px-4 py-3 text-sm font-semibold tracking-wide transition ${
                    panel === "results"
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  RESULTS
                </button>
                <button
                  type="button"
                  onClick={() => openPanel("history")}
                  className={`px-4 py-3 text-sm font-semibold tracking-wide transition ${
                    panel === "history"
                      ? "bg-white/10 text-white"
                      : "text-white/65 hover:text-white"
                  }`}
                >
                  HISTORY
                </button>
              </div>

              <div className="mt-5">
                {panel === "analyze" && (
                  <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <h2 className="text-sm font-semibold text-white">
                      Analyze Resume
                    </h2>
                    <p className="mt-1 text-sm leading-6 text-white/65">
                      Provide a resume and role context to generate an ATS
                      score.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Resume (PDF/DOCX)
                        </div>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.docx"
                          onChange={(e) => setFile(e.target.files[0])}
                          className="mt-2 block w-full text-sm text-white/80 file:mr-4 file:rounded-xl file:border file:border-white/10 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-white/15"
                        />
                      </label>

                      <div className="rounded-xl border border-white/10 bg-slate-950/20 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="text-xs font-medium uppercase tracking-wide text-white/55">
                              Selected File
                            </div>
                            <div className="mt-1 text-sm text-white/80">
                              {selectedFileName || "No resume selected yet"}
                            </div>
                          </div>
                          {selectedFileName && (
                            <button
                              type="button"
                              onClick={clearSelectedFile}
                              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold tracking-wide text-white hover:bg-white/15"
                            >
                              Clear file
                            </button>
                          )}
                        </div>
                      </div>

                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Job Role
                        </div>
                        <input
                          type="text"
                          placeholder="Enter Job Role"
                          value={jobRole}
                          onChange={(e) => setJobRole(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10"
                        />
                      </label>

                      <label className="block text-left">
                        <div className="text-xs font-medium text-white/70">
                          Job Description
                        </div>
                        <textarea
                          placeholder="Enter Job Description"
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                          rows={8}
                          className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/35 outline-none focus:border-emerald-300/50 focus:ring-4 focus:ring-emerald-300/10"
                        />
                      </label>

                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs leading-5 text-white/55">
                        Resume upload is required. Adding the role and job
                        description gives the analyzer more context for ATS
                        matching.
                      </div>

                      <button
                        type="submit"
                        disabled={loading || !file}
                        className="w-full rounded-xl bg-lime-300 px-4 py-2.5 text-sm font-extrabold tracking-wide text-slate-950 hover:bg-lime-200 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {loading
                          ? "Analyzing..."
                          : file
                          ? "Analyze Resume"
                          : "Select a resume to continue"}
                      </button>
                    </form>
                  </section>
                )}

                {panel === "results" && (
                  <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        Results
                      </h2>
                      <p className="mt-1 text-sm leading-6 text-white/65">
                        Review the ATS score, summary metrics, and focused
                        required vs preferred skill gaps.
                      </p>
                    </div>

                    {!currentResult ? (
                      <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/20 p-4 text-sm text-white/65">
                        Results will appear here after you analyze a resume or
                        open a past result from history.
                      </div>
                    ) : (
                      <div className="mt-5">
                        <div className="flex flex-wrap items-end justify-between gap-4">
                          <div>
                            <div className="text-xs font-medium text-white/70">
                              ATS Score
                            </div>
                            <div className="mt-1 text-3xl font-semibold text-white">
                              <span className={scoreClass}>
                                {formatNumber(currentResult?.ats_score, 2)}
                              </span>
                            </div>
                          </div>

                          <div className="text-sm text-white/80">
                            <div>
                              Fit Level:{" "}
                              <span className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
                                {currentResult?.fit_level ?? "-"}
                              </span>
                            </div>
                            <div className="mt-2">
                              Experience:{" "}
                              <span className="text-white">
                                {formatExperience(
                                  experienceYears,
                                  experienceRequired
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        {summaryCards.length > 0 && (
                          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {summaryCards.map((card) => (
                              <div
                                key={card.label}
                                className={`rounded-xl border p-4 ${card.accentClass}`}
                              >
                                <div className="text-xs font-medium uppercase tracking-[0.24em] text-white/55">
                                  {card.label}
                                </div>
                                <div className="mt-2 text-2xl font-semibold">
                                  {card.value}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-6 space-y-5">
                          <div className="grid gap-4 sm:grid-cols-2">
                            {renderSkillSectionCard({
                              title: "Required Skills",
                              description:
                                "Core requirements pulled from the role profile.",
                              matchedSkills: requiredMatchedSkills,
                              missingSkills: requiredMissingSkills,
                              matchedEmptyLabel: "No required skills matched",
                              missingEmptyLabel: "No required skills missing",
                              matchedClassName:
                                "rounded-full border border-white/10 bg-emerald-300/15 px-3 py-1 text-sm text-emerald-200",
                              missingClassName:
                                "rounded-full border border-white/10 bg-red-300/15 px-3 py-1 text-sm text-red-200",
                            })}

                            {renderSkillSectionCard({
                              title: "Preferred Skills",
                              description:
                                "Helpful extras that can strengthen the profile.",
                              matchedSkills: preferredMatchedSkills,
                              missingSkills: preferredMissingSkills,
                              matchedEmptyLabel: "No preferred skills matched",
                              missingEmptyLabel: "No preferred skills identified",
                              matchedClassName:
                                "rounded-full border border-white/10 bg-cyan-300/15 px-3 py-1 text-sm text-cyan-200",
                              missingClassName:
                                "rounded-full border border-white/10 bg-amber-300/15 px-3 py-1 text-sm text-amber-200",
                            })}
                          </div>

                          {recommendations.length > 0 && (
                            <div className="rounded-xl border border-white/10 bg-slate-950/20 p-4">
                              <h3 className="text-sm font-semibold text-white">
                                Recommendations
                              </h3>
                              <p className="mt-1 text-sm text-white/55">
                                High-value changes that can improve the next
                                submission.
                              </p>
                              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-white/70">
                                {recommendations.map((recommendation, index) => (
                                  <li key={index}>{recommendation}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                )}

                {panel === "history" && (
                  <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2 className="text-sm font-semibold text-white">
                          History
                        </h2>
                        <p className="mt-1 text-sm leading-6 text-white/65">
                          Browse previous ATS analyses and reopen any result.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void fetchHistory()}
                        disabled={historyLoading}
                        className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold tracking-wide text-white hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {historyLoading ? "Refreshing..." : "Refresh"}
                      </button>
                    </div>

                    {historyLoading ? (
                      <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/20 p-4 text-sm text-white/65">
                        Loading history...
                      </div>
                    ) : historyError ? (
                      <div className="mt-5 rounded-xl border border-red-300/20 bg-red-300/10 p-5">
                        <div className="text-sm font-semibold text-red-100">
                          Unable to load history
                        </div>
                        <p className="mt-1 text-sm leading-6 text-red-100/80">
                          {historyError}
                        </p>
                        <button
                          type="button"
                          onClick={() => void fetchHistory()}
                          className="mt-4 rounded-xl border border-red-100/20 bg-white/10 px-3 py-2 text-xs font-semibold tracking-wide text-white hover:bg-white/15"
                        >
                          Try again
                        </button>
                      </div>
                    ) : historyItems.length === 0 ? (
                      <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/20 p-5">
                        <div className="text-sm font-semibold text-white">
                          No saved analyses yet
                        </div>
                        <p className="mt-1 text-sm leading-6 text-white/65">
                          Run your first resume check to build up history here.
                        </p>
                        <button
                          type="button"
                          onClick={() => openPanel("analyze")}
                          className="mt-4 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold tracking-wide text-white hover:bg-white/15"
                        >
                          Analyze a resume
                        </button>
                      </div>
                    ) : (
                      <div className="mt-5 space-y-4">
                        {historyItems.map((item, index) => {
                          const itemSummaryCards = buildSummaryCards(item);
                          const itemScoreClass = getAtsScoreClass(item?.ats_score);

                          return (
                            <article
                              key={item?.id ?? `${item?.createdAt}-${index}`}
                              className="rounded-2xl border border-white/10 bg-slate-950/20 p-5"
                            >
                              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                  <div className="text-xs font-medium uppercase tracking-wide text-white/50">
                                    {formatDateTime(item?.createdAt)}
                                  </div>
                                  <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <div className="text-2xl font-semibold text-white">
                                      <span className={itemScoreClass}>
                                        {formatNumber(item?.ats_score, 2)}
                                      </span>
                                    </div>
                                    <span className="rounded-full border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">
                                      {item?.fit_level ?? "Unknown fit"}
                                    </span>
                                  </div>
                                  <div className="mt-2 text-sm text-white/65">
                                    Experience:{" "}
                                    {formatExperience(
                                      item?.experience_years,
                                      item?.experience_required
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setResult(item);
                                    setPanel("results");
                                  }}
                                  className="rounded-xl bg-lime-300 px-4 py-2 text-sm font-extrabold tracking-wide text-slate-950 hover:bg-lime-200"
                                >
                                  Open result
                                </button>
                              </div>

                              {itemSummaryCards.length > 0 && (
                                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                  {itemSummaryCards.map((card) => (
                                    <div
                                      key={`${item?.id ?? index}-${card.label}`}
                                      className={`rounded-xl border p-4 ${card.accentClass}`}
                                    >
                                      <div className="text-xs font-medium uppercase tracking-[0.24em] text-white/55">
                                        {card.label}
                                      </div>
                                      <div className="mt-2 text-2xl font-semibold">
                                        {card.value}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </div>
          </main>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
