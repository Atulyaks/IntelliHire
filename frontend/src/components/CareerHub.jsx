
import { useEffect, useState } from "react";
import {
  getJobRecommendations,
  generateApplicationEmail,
  getSavedJobs,
  saveJob,
  updateJobStatus,
  deleteSavedJob,
} from "../services/api";

const statuses = ["SAVED", "APPLIED", "INTERVIEW", "REJECTED", "OFFER"];

export default function CareerHub({ resumeFile }) {
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [scope, setScope] = useState("India + remote international");
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [recruiterEmail, setRecruiterEmail] = useState("");

  async function loadSavedJobs() {
    try {
      const data = await getSavedJobs();
      setSavedJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadSavedJobs();
  }, []);

  async function discoverJobs() {
    if (!resumeFile) {
      setError("Upload your resume in Resume Analysis first.");
      return;
    }

    setLoading(true);
    setError("");
    setJobs([]);

    try {
      const data = await getJobRecommendations(resumeFile, scope);
      const results = data.jobs || data.recommendations || data.results || [];
      setJobs(Array.isArray(results) ? results : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(job) {
    try {
      await saveJob({
        company: job.company,
        title: job.title,
        location: job.location,
        applyUrl: job.applyUrl,
      });
      await loadSavedJobs();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleStatus(id, status) {
    try {
      await updateJobStatus(id, status);
      await loadSavedJobs();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteSavedJob(id);
      await loadSavedJobs();
    } catch (err) {
      setError(err.message);
    }
  }

  async function createEmail() {
    if (!resumeFile || !selectedJob) return;

    setEmailLoading(true);
    setError("");
    setEmailDraft("");

    try {
      const data = await generateApplicationEmail({
        file: resumeFile,
        company: selectedJob.company,
        role: selectedJob.title,
        jobDescription: selectedJob.description || "",
        recruiterEmail,
      });

      setEmailDraft(data.emailDraft || "No email draft returned.");
    } catch (err) {
      setError(err.message);
    } finally {
      setEmailLoading(false);
    }
  }

  return (
    <div className="space-y-8 text-white">
      <section className="rounded-2xl border border-white/10 bg-[#111114] p-6">
        <div className="mb-5">
          <p className="text-sm text-violet-400">INTELLIHIRE / CAREER ENGINE</p>
          <h2 className="mt-2 text-2xl font-bold">Discover your next opportunity</h2>
          <p className="mt-1 text-sm text-gray-400">
            Find relevant companies and early-career technical roles.
          </p>
        </div>

        <label className="mb-2 block text-sm text-gray-300">
          Job search location
        </label>

        <select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-[#09090b] p-3 text-white"
        >
          <option>India + remote international</option>
          <option>India only</option>
          <option>Remote international only</option>
        </select>

        <button
          onClick={discoverJobs}
          disabled={loading}
          className="mt-4 w-full rounded-xl bg-violet-600 p-3 font-semibold hover:bg-violet-500 disabled:opacity-50"
        >
          {loading ? "Discovering opportunities..." : "Find matching jobs"}
        </button>

        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </p>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-xl font-bold">Recommended opportunities</h3>
          <span className="text-sm text-gray-400">{jobs.length} results</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job, index) => (
            <article
              key={job.applyUrl || index}
              className="rounded-2xl border border-white/10 bg-[#111114] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold">{job.title}</h4>
                  <p className="mt-1 text-sm text-violet-400">{job.company}</p>
                  <p className="mt-1 text-xs text-gray-400">{job.location}</p>
                </div>
                <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-sm text-violet-300">
                  {Number(job.matchScore || 0).toFixed(1)}%
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-400">
                <p>Skill match: {Number(job.skillMatchPercentage || 0).toFixed(1)}%</p>
                <p>TF-IDF: {Number(job.tfidfSimilarity || 0).toFixed(1)}%</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  onClick={() => handleSave(job)}
                  className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"
                >
                  Save job
                </button>

                <button
                  onClick={() => {
                    setSelectedJob(job);
                    setEmailDraft("");
                    setRecruiterEmail("");
                  }}
                  className="rounded-lg bg-violet-600 px-3 py-2 text-sm hover:bg-violet-500"
                >
                  Generate email
                </button>

                {job.applyUrl && (
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-white/20 px-3 py-2 text-sm hover:bg-white/10"
                  >
                    Apply
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedJob && (
        <section className="rounded-2xl border border-violet-500/30 bg-[#111114] p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold">AI application email</h3>
            <button
              onClick={() => setSelectedJob(null)}
              className="text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            {selectedJob.title} at {selectedJob.company}
          </p>

          <label className="mt-5 block text-sm text-gray-300">
            Verified recruiter email (optional)
          </label>
          <input
            value={recruiterEmail}
            onChange={(e) => setRecruiterEmail(e.target.value)}
            placeholder="Enter only a verified public email"
            className="mt-2 w-full rounded-lg border border-white/10 bg-black p-3 text-sm"
          />

          <button
            onClick={createEmail}
            disabled={emailLoading}
            className="mt-4 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold disabled:opacity-50"
          >
            {emailLoading ? "Generating..." : "Generate application email"}
          </button>

          {emailDraft && (
            <div className="mt-5">
              <textarea
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                rows={12}
                className="w-full rounded-lg border border-white/10 bg-black p-4 text-sm leading-6"
              />
              <button
                onClick={() => navigator.clipboard.writeText(emailDraft)}
                className="mt-3 rounded-lg border border-white/20 px-4 py-2 text-sm"
              >
                Copy email
              </button>
              <p className="mt-2 text-xs text-gray-500">
                Review and verify the draft before sending.
              </p>
            </div>
          )}
        </section>
      )}

      <section className="rounded-2xl border border-white/10 bg-[#111114] p-6">
        <h3 className="mb-4 text-xl font-bold">Application tracker</h3>

        {savedJobs.length === 0 ? (
          <p className="text-sm text-gray-400">No saved jobs yet.</p>
        ) : (
          <div className="space-y-3">
            {savedJobs.map((job) => (
              <div
                key={job.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 p-4 md:flex-row md:items-center"
              >
                <div>
                  <p className="font-semibold">{job.title}</p>
                  <p className="text-sm text-violet-400">{job.company}</p>
                  <p className="text-xs text-gray-500">{job.location}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={job.status}
                    onChange={(e) => handleStatus(job.id, e.target.value)}
                    className="rounded-lg border border-white/10 bg-black p-2 text-xs"
                  >
                    {statuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => handleDelete(job.id)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
