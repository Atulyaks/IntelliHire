
const API_BASE = "http://localhost:8080/api";

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

export async function getJobRecommendations(file, scope) {
  const form = new FormData();
  form.append("file", file);
  form.append("scope", scope);

  return handleResponse(
    await fetch(`${API_BASE}/jobs/recommendations`, {
      method: "POST",
      body: form,
    })
  );
}

export async function generateApplicationEmail({
  file,
  company,
  role,
  jobDescription,
  recruiterEmail,
}) {
  const form = new FormData();
  form.append("file", file);
  form.append("company", company);
  form.append("role", role);
  form.append("jobDescription", jobDescription);
  if (recruiterEmail) form.append("recruiterEmail", recruiterEmail);

  return handleResponse(
    await fetch(`${API_BASE}/ai/application-email`, {
      method: "POST",
      body: form,
    })
  );
}

export async function getSavedJobs() {
  return handleResponse(
    await fetch(`${API_BASE}/saved-jobs`)
  );
}

export async function saveJob(job) {
  return handleResponse(
    await fetch(`${API_BASE}/saved-jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(job),
    })
  );
}

export async function updateJobStatus(id, status) {
  return handleResponse(
    await fetch(`${API_BASE}/saved-jobs/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
  );
}

export async function deleteSavedJob(id) {
  return handleResponse(
    await fetch(`${API_BASE}/saved-jobs/${id}`, {
      method: "DELETE",
    })
  );
}
