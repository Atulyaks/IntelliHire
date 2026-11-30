
import { useEffect, useState } from "react";
import Login from "./components/Login";
import CareerHub from "./components/CareerHub";

import { auth } from "./firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  loginUser,
  registerUser,
  loginWithGoogle,
  resetPassword,
  logoutUser
} from "./firebase/authService";
import { getAuthErrorMessage } from "./firebase/authErrors";

import {
  Upload,
  FileText,
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  XCircle,
  Loader2,
  Target,
  Code2,
  ArrowUpRight,
  Trash2,
  WandSparkles
} from "lucide-react";

function App() {
  // Firebase authentication state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const isLoginPage = window.location.pathname === "/login";

  // Existing IntelliHire dashboard state
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [generatedProfile, setGeneratedProfile] = useState("");
  const [results, setResults] = useState(null);

  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  // Keep React synchronized with the Firebase session.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Protect the dashboard and redirect authenticated users away from login.
  useEffect(() => {
    if (authLoading) return;

    if (user && isLoginPage) {
      window.location.replace("/");
    } else if (!user && !isLoginPage) {
      window.location.replace("/login");
    }
  }, [user, authLoading, isLoginPage]);

  const handleLogin = async (credentials) => {
    try {
      await loginUser(credentials);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const handleSignup = async (credentials) => {
    try {
      await registerUser(credentials);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const handleForgotPassword = async (email) => {
    try {
      await resetPassword(email);
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error) {
      alert(getAuthErrorMessage(error));
    }
  };

  // Wait until Firebase has restored the user's session.
  if (
    authLoading ||
    (user && isLoginPage) ||
    (!user && !isLoginPage)
  ) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-violet-400" size={36} />
        <p className="text-zinc-400 text-sm">
          Checking your IntelliHire session...
        </p>
      </div>
    );
  }

  // Render the existing login page with working Firebase handlers.
  if (isLoginPage) {
    return (
      <Login
        onLogin={handleLogin}
        onSignup={handleSignup}
        onGoogleLogin={handleGoogleLogin}
        onForgotPassword={handleForgotPassword}
      />
    );
  }

  // Generate job profile using local Ollama AI
  const generateJobProfile = async () => {
    if (!jobRole.trim()) {
      setError("Please enter a job role first.");
      return;
    }

    setGenerating(true);
    setError("");
    setGeneratedProfile("");

    try {
      const response = await fetch(
        "http://localhost:8080/api/ai/job-profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            role: jobRole
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to generate job profile."
        );
      }

      const profile = data.jobProfile;

      if (!profile) {
        throw new Error("AI returned an empty job profile.");
      }

      setGeneratedProfile(profile);
      setJobDescription(profile);
      setResults(null);

    } catch (err) {
      setError(
        err.message || "Unable to connect to IntelliHire AI."
      );
    } finally {
      setGenerating(false);
    }
  };

  // Resume matching functionality
  const analyzeResume = async () => {
    if (!file) {
      setError("Please upload a PDF resume first.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter or generate a job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("jobDescription", jobDescription);

    try {
      const response = await fetch(
        "http://localhost:8080/api/match/analyze",
        {
          method: "POST",
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Analysis failed");
      }

      setResults(data);

    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  // Reset resume analysis
  const reset = () => {
    setFile(null);
    setResults(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">

      {/* Navigation */}
      <nav className="border-b border-white/10 px-6 py-5">
        <div className="max-w-7xl mx-auto flex justify-between items-center">

          <div className="flex items-center gap-3">
            <div className="bg-violet-600 p-2 rounded-xl">
              <BrainCircuit size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight">
                IntelliHire
              </h1>
              <p className="text-xs text-zinc-500">
                AI Recruitment Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-sm text-zinc-300 max-w-48 truncate">
              Welcome, {user?.displayName || user?.email?.split("@")[0] || "User"}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="text-sm border border-white/10 px-4 py-2 rounded-lg hover:border-violet-500 hover:text-violet-400 transition"
            >
              Sign out
            </button>

            <span className="text-xs border border-emerald-500/30 text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-full">
              ● System Online
            </span>
          </div>

        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">

        {/* Hero */}
        <div className="mb-10">

          <div className="flex items-center gap-2 text-violet-400 text-sm mb-3">
            <Sparkles size={16} />
            INTELLIGENT RESUME SCREENING
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Find the right talent.
            <span className="text-violet-400"> Smarter.</span>
          </h2>

          <p className="text-zinc-400 max-w-2xl">
            Generate job profiles using local AI, upload resumes
            and let IntelliHire analyze skills and calculate
            job relevance.
          </p>

        </div>

        {/* AI Job Profile Generator */}
        <section className="bg-gradient-to-br from-violet-950/40 to-[#111114] border border-violet-500/20 rounded-2xl p-6 mb-6">

          <div className="flex items-center gap-3 mb-5">

            <div className="bg-violet-500/15 p-3 rounded-xl text-violet-400">
              <WandSparkles size={24} />
            </div>

            <div>
              <h3 className="font-semibold text-lg">
                AI Job Profile Generator
              </h3>

              <p className="text-sm text-zinc-500">
                Powered by Qwen 2.5 · Running locally with Ollama
              </p>
            </div>

          </div>

          <label className="block text-sm text-zinc-300 mb-2">
            Enter Job Role
          </label>

          <div className="flex flex-col md:flex-row gap-3">

            <input
              type="text"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !generating) {
                  generateJobProfile();
                }
              }}
              placeholder="e.g. Java Backend Developer Intern"
              className="flex-1 bg-[#09090b] border border-zinc-800 rounded-xl px-4 py-4 text-sm outline-none focus:border-violet-500 transition"
            />

            <button
              onClick={generateJobProfile}
              disabled={generating}
              className="px-6 py-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 font-semibold flex items-center justify-center gap-2 transition"
            >
              {generating ? (
                <>
                  <Loader2 className="animate-spin" size={19} />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={19} />
                  Generate with AI
                </>
              )}
            </button>

          </div>

          <p className="text-xs text-zinc-500 mt-3">
            Create suggested job requirements, technical skills,
            responsibilities and interview questions from a job role.
          </p>

          {generatedProfile && (
            <div className="mt-6 border border-violet-500/20 bg-black/20 rounded-xl p-5">

              <div className="flex items-center gap-2 text-violet-400 mb-3">
                <CheckCircle2 size={18} />
                <span className="font-semibold text-sm">
                  AI Job Profile Generated
                </span>
              </div>

              <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-zinc-300">
                {generatedProfile}
              </pre>

              <p className="text-xs text-emerald-400 mt-4">
                This profile has been added to the Job Description
                section below.
              </p>

            </div>
          )}

        </section>

        {/* Main Input Sections */}
        <div className="grid lg:grid-cols-2 gap-6">

          {/* Resume Upload */}
          <section className="bg-[#111114] border border-white/10 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-violet-500/15 p-3 rounded-xl text-violet-400">
                <FileText size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-lg">
                  Upload Resume
                </h3>

                <p className="text-sm text-zinc-500">
                  Upload a candidate's PDF resume
                </p>
              </div>

            </div>

            <label className="border-2 border-dashed border-zinc-700 hover:border-violet-500 transition rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer min-h-64">

              <Upload size={35} className="text-violet-400 mb-4" />

              <span className="font-medium text-center break-all">
                {file ? file.name : "Click to upload your resume"}
              </span>

              <span className="text-xs text-zinc-500 mt-2">
                PDF format · Maximum 10 MB
              </span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const selected = e.target.files?.[0];
                  if (!selected) return;

                  if (selected.size > 10 * 1024 * 1024) {
                    setError("File size must be below 10 MB.");
                    e.target.value = "";
                    return;
                  }

                  if (
                    selected.type !== "application/pdf" &&
                    !selected.name.toLowerCase().endsWith(".pdf")
                  ) {
                    setError("Please select a PDF file.");
                    e.target.value = "";
                    return;
                  }

                  setFile(selected);
                  setResults(null);
                  setError("");
                }}
              />

            </label>

            {file && (
              <div className="mt-4 flex justify-between items-center bg-white/5 rounded-lg p-3">

                <div className="flex items-center gap-2 text-sm min-w-0">
                  <FileText size={18} className="text-violet-400 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>

                <button
                  onClick={reset}
                  className="text-zinc-400 hover:text-red-400"
                >
                  <Trash2 size={18} />
                </button>

              </div>
            )}

          </section>

          {/* Job Description */}
          <section className="bg-[#111114] border border-white/10 rounded-2xl p-6">

            <div className="flex items-center gap-3 mb-6">

              <div className="bg-blue-500/15 p-3 rounded-xl text-blue-400">
                <Code2 size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-lg">
                  Job Description
                </h3>

                <p className="text-sm text-zinc-500">
                  Edit AI-generated requirements or enter your own
                </p>
              </div>

            </div>

            <textarea
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                setResults(null);
              }}
              placeholder="Generate a job profile above or enter a complete job description here..."
              className="w-full h-64 bg-[#09090b] border border-zinc-800 rounded-xl p-4 text-sm text-white resize-none outline-none focus:border-violet-500 transition placeholder:text-zinc-600"
            />

            <p className="text-xs text-zinc-500 mt-3">
              You can edit the generated profile before analyzing
              the candidate's resume.
            </p>

          </section>

        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl">
            {error}
          </div>
        )}

        {/* Analyze Button */}
        <button
          onClick={analyzeResume}
          disabled={loading || generating}
          className="mt-8 w-full py-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-60 font-semibold flex items-center justify-center gap-3 transition shadow-lg shadow-violet-900/20"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={20} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={20} />
              Analyze Resume
              <ArrowUpRight size={19} />
            </>
          )}
        </button>

        {/* Analysis Results */}
        {results && (
          <section className="mt-12 space-y-6">

            <div>
              <p className="text-violet-400 text-sm mb-2">
                <Sparkles size={15} className="inline mr-2" />
                ANALYSIS COMPLETE
              </p>

              <h2 className="text-3xl font-bold">
                Resume Analysis Report
              </h2>

              <p className="text-zinc-500 text-sm mt-2">
                {results.filename}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <div className="bg-[#111114] border border-white/10 p-6 rounded-2xl">
                <Target className="text-violet-400 mb-3" size={26} />

                <p className="text-zinc-400 text-sm">
                  Required Skill Coverage
                </p>

                <h3 className="text-5xl font-bold mt-3 text-violet-400">
                  {results.skillMatchPercentage}%
                </h3>

                <p className="text-xs text-zinc-500 mt-2">
                  {results.matchedSkills.length} of{" "}
                  {results.requiredSkills.length} required skills found
                </p>
              </div>

              <div className="bg-[#111114] border border-white/10 p-6 rounded-2xl">
                <BrainCircuit className="text-blue-400 mb-3" size={26} />

                <p className="text-zinc-400 text-sm">
                  TF-IDF Similarity
                </p>

                <h3 className="text-5xl font-bold mt-3 text-blue-400">
                  {results.tfidfSimilarity}%
                </h3>

                <p className="text-xs text-zinc-500 mt-2">
                  Resume and job description text similarity
                </p>
              </div>

            </div>

            <div className="grid md:grid-cols-2 gap-5">

              <div className="bg-[#111114] border border-white/10 p-6 rounded-2xl">

                <h3 className="font-semibold mb-5 flex items-center gap-2">
                  <CheckCircle2 className="text-emerald-400" />
                  Matched Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {results.matchedSkills.length ? (
                    results.matchedSkills.map(skill => (
                      <span
                        key={skill}
                        className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-2 rounded-lg text-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-zinc-500 text-sm">
                      No matched skills.
                    </p>
                  )}
                </div>

              </div>

              <div className="bg-[#111114] border border-white/10 p-6 rounded-2xl">

                <h3 className="font-semibold mb-5 flex items-center gap-2">
                  <XCircle className="text-red-400" />
                  Missing Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {results.missingSkills.length ? (
                    results.missingSkills.map(skill => (
                      <span
                        key={skill}
                        className="bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-2 rounded-lg text-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-emerald-400 text-sm">
                      All listed skills were found!
                    </p>
                  )}
                </div>

              </div>

            </div>

            <button
              onClick={reset}
              className="px-6 py-3 border border-zinc-700 hover:border-violet-500 rounded-xl text-sm transition"
            >
              Analyze Another Resume
            </button>

          </section>
        )}

        {/* Career Recommendation Engine */}
        <section className="mt-16">
          <CareerHub resumeFile={file} />
        </section>

        {/* Footer */}
        <footer className="mt-20 pt-6 border-t border-white/10 text-center text-zinc-600 text-xs">
          IntelliHire · AI-Powered Resume Screening System ·
          Built with React, Spring Boot & Ollama
        </footer>

      </main>
    </div>
  );
}

export default App;
