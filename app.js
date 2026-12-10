"use strict";

const STORAGE_KEY = "weekly-tech-pulse-submissions";

const dashboardView = document.querySelector("#dashboardView");
const formView = document.querySelector("#formView");
const form = document.querySelector("#checkInForm");
const rows = document.querySelector("#submissionRows");
const emptyState = document.querySelector("#emptyState");
const searchInput = document.querySelector("#searchInput");
const toast = document.querySelector("#toast");

let submissions = [];
let usingFilePersistence = false;

async function loadSubmissions() {
  try {
    const response = await fetch("/api/submissions");
    if (!response.ok) throw new Error("Server unavailable");
    const saved = await response.json();
    submissions = Array.isArray(saved) ? saved : [];
  } catch {
    usingFilePersistence = true;
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      submissions = Array.isArray(saved) ? saved : [];
    } catch {
      submissions = [];
    }
  }
  renderSubmissions();
}

async function saveSubmissions() {
  if (!usingFilePersistence) {
    try {
      const response = await fetch("/api/submissions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissions)
      });
      if (!response.ok) throw new Error("Unable to save");
    } catch {
      usingFilePersistence = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    }
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  }
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value == null ? "" : String(value);
  return element.innerHTML;
}

function formatDate(iso) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(iso));
}

function showView(viewName) {
  const isDashboard = viewName === "dashboard";
  dashboardView.classList.toggle("active", isDashboard);
  formView.classList.toggle("active", !isDashboard);
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.view === viewName);
  });
  document.querySelector("#pageTitle").textContent = isDashboard ? "Weekly overview" : "New weekly check-in";
  if (!isDashboard) form.querySelector("input").focus();
}

function openForm() {
  showView("form");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeForm() {
  form.reset();
  const toolsContainer = document.querySelector("#toolsContainer");
  toolsContainer.innerHTML = "";
  toolsContainer.append(createToolRow());
  showView("dashboard");
}

function averageRating(submission) {
  const rated = submission.tools.map((tool) => Number(tool.rating)).filter((rating) => rating > 0);
  if (!rated.length) return 0;
  return rated.reduce((sum, rating) => sum + rating, 0) / rated.length;
}

function renderSubmissions() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = submissions.filter((submission) => {
    const searchable = [
      submission.name,
      submission.team,
      submission.accomplishments,
      submission.goals,
      submission.blockers,
      ...submission.tools.map((tool) => `${tool.name} ${tool.description}`)
    ].join(" ").toLowerCase();
    return searchable.includes(query);
  });

  rows.innerHTML = filtered.map((submission) => {
    const rating = averageRating(submission);
    const stars = rating
      ? "★".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating))
      : "—";
    return `
      <tr>
        <td>${escapeHtml(formatDate(submission.createdAt))}</td>
        <td class="name-cell">${escapeHtml(submission.name)}</td>
        <td><span class="team-pill">${escapeHtml(submission.team)}</span></td>
        <td><div class="truncate" title="${escapeHtml(submission.accomplishments)}">${escapeHtml(submission.accomplishments)}</div></td>
        <td><span class="stars" title="${rating ? rating.toFixed(1) + " out of 5" : "No rating"}">${stars}</span></td>
        <td>
          <div class="row-actions">
            <button class="row-detail" type="button" data-detail-id="${escapeHtml(submission.id)}" aria-label="View ${escapeHtml(submission.name)} submission">View</button>
            <button class="row-delete" type="button" data-delete-id="${escapeHtml(submission.id)}" aria-label="Delete ${escapeHtml(submission.name)} submission">
              <svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  }).join("");

  emptyState.classList.toggle("visible", filtered.length === 0);
  document.querySelector("table").style.display = filtered.length === 0 ? "none" : "table";
  updateStats();
}

function updateStats() {
  document.querySelector("#totalStat").textContent = submissions.length;
  document.querySelector("#memberStat").textContent = new Set(submissions.map((item) => item.name.trim().toLowerCase())).size;
  document.querySelector("#toolStat").textContent = submissions.reduce((total, item) => total + item.tools.filter((tool) => tool.name.trim()).length, 0);
}

function createToolRow() {
  const row = document.createElement("div");
  row.className = "tool-row";
  row.innerHTML = `
    <label class="field"><span>Name</span><input name="toolName" type="text" maxlength="80" placeholder="Tool name" /></label>
    <label class="field"><span>Short description</span><input name="toolDescription" type="text" maxlength="300" placeholder="What does it do?" /></label>
    <label class="field"><span>Link <em>(optional)</em></span><input name="toolLink" type="url" placeholder="https://..." /></label>
    <label class="field rating-field"><span>Rating</span><select name="toolRating" aria-label="Tool rating">
      <option value="">Select</option><option value="1">1 - Poor</option><option value="2">2 - Fair</option>
      <option value="3">3 - Good</option><option value="4">4 - Very good</option><option value="5">5 - Excellent</option>
    </select></label>`;
  return row;
}

function collectTools() {
  const containers = document.querySelectorAll(".tool-row");
  return [...containers].map((container) => ({
    name: container.querySelector('[name="toolName"]').value.trim(),
    description: container.querySelector('[name="toolDescription"]').value.trim(),
    link: container.querySelector('[name="toolLink"]').value.trim(),
    rating: container.querySelector('[name="toolRating"]').value
  })).filter((tool) => tool.name || tool.description || tool.link || tool.rating);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function openSubmissionDetail(id) {
  const submission = submissions.find((item) => item.id === id);
  if (!submission) return;
  const tools = submission.tools.length
    ? submission.tools.map((tool) => `
      <div class="detail-tool">
        <strong>${escapeHtml(tool.name || "Unnamed tool")} ${tool.rating ? `- ${escapeHtml(tool.rating)}/5` : ""}</strong>
        ${tool.description ? `<p>${escapeHtml(tool.description)}</p>` : ""}
        ${tool.link ? `<a href="${escapeHtml(tool.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(tool.link)}</a>` : ""}
      </div>`).join("")
    : '<p class="detail-empty">No tools were evaluated this week.</p>';

  document.querySelector("#detailTitle").textContent = `${submission.name}'s check-in`;
  document.querySelector("#detailContent").innerHTML = `
    <div class="detail-meta">
      <div><span>Team or department</span><strong>${escapeHtml(submission.team)}</strong></div>
      <div><span>Submitted</span><strong>${escapeHtml(formatDate(submission.createdAt))}</strong></div>
    </div>
    <div class="detail-block"><span>Weekly accomplishments</span><p>${escapeHtml(submission.accomplishments)}</p></div>
    <div class="detail-block"><span>Goals for the upcoming week</span><p>${escapeHtml(submission.goals)}</p></div>
    <div class="detail-block"><span>Major challenges / blockers</span><p>${escapeHtml(submission.blockers)}</p></div>
    <div class="detail-block"><span>Tools evaluated</span><div class="detail-tools">${tools}</div></div>`;
  document.querySelector("#detailDialog").showModal();
}

function exportCsv() {
  if (!submissions.length) {
    showToast("No submissions to export");
    return;
  }
  const headers = ["Submitted", "Name", "Team", "Accomplishments", "Goals", "Blockers", "Tools"];
  const records = submissions.map((submission) => [
    formatDate(submission.createdAt),
    submission.name,
    submission.team,
    submission.accomplishments,
    submission.goals,
    submission.blockers,
    submission.tools.map((tool) => `${tool.name} (${tool.rating}/5)`).join("; ")
  ]);
  const csv = [headers, ...records].map((record) =>
    record.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")
  ).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "weekly-tech-pulse.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("CSV exported");
}

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => showView(item.dataset.view));
});
document.querySelector("#newEntryButton").addEventListener("click", openForm);
document.querySelector("#emptyNewEntry").addEventListener("click", openForm);
document.querySelector("#closeForm").addEventListener("click", closeForm);
document.querySelector("#cancelButton").addEventListener("click", closeForm);
document.querySelector("#exportButton").addEventListener("click", exportCsv);
document.querySelector("#closeDetail").addEventListener("click", () => document.querySelector("#detailDialog").close());
document.querySelector("#detailDialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
searchInput.addEventListener("input", renderSubmissions);

document.querySelector("#addToolButton").addEventListener("click", () => {
  const container = document.querySelector("#toolsContainer");
  container.append(createToolRow());
});

rows.addEventListener("click", async (event) => {
  const detailButton = event.target.closest("[data-detail-id]");
  if (detailButton) {
    openSubmissionDetail(detailButton.dataset.detailId);
    return;
  }
  const button = event.target.closest("[data-delete-id]");
  if (!button) return;
  if (!window.confirm("Delete this submission?")) return;
  submissions = submissions.filter((submission) => submission.id !== button.dataset.deleteId);
  await saveSubmissions();
  renderSubmissions();
  showToast("Submission deleted");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const submission = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    name: data.get("name").trim(),
    team: data.get("team").trim(),
    accomplishments: data.get("accomplishments").trim(),
    goals: data.get("goals").trim(),
    blockers: data.get("blockers").trim(),
    tools: collectTools()
  };
  submissions.unshift(submission);
  await saveSubmissions();
  closeForm();
  renderSubmissions();
  showToast("Check-in submitted");
});

document.querySelector("#todayLabel").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date());

loadSubmissions();
