const STORAGE_KEY = "pgcirs_state_v1";

// Registered municipal & gram panchayat officials
// Office Code acts like a SWIFT/IFSC code identifying the jurisdiction
const REGISTERED_OFFICIALS = [
  {
    officeCode: "GP-HLG-04",
    officeName: "Halligattu Gram Panchayat",
    credentialId: "KGID-4092",
    password: "panchayat@123",
    name: "Raghavendra Kulkarni",
    designation: "Panchayat Development Officer (PDO)",
    mobileMasked: "XXXXXX7821"
  },
  {
    officeCode: "GP-HLG-04",
    officeName: "Halligattu Gram Panchayat",
    credentialId: "KGID-5180",
    password: "works@123",
    name: "Kavita Deshpande",
    designation: "Junior Engineer (Rural Works)",
    mobileMasked: "XXXXXX3390"
  },
  {
    officeCode: "MUN-BLR-01",
    officeName: "Bengaluru Central Municipality",
    credentialId: "HRMS-8821",
    password: "muni@123",
    name: "Suresh Babu",
    designation: "Assistant Executive Engineer",
    mobileMasked: "XXXXXX6104"
  },
  {
    officeCode: "MUN-MYS-02",
    officeName: "Mysuru Municipal Zone",
    credentialId: "HRMS-3044",
    password: "mysore@123",
    name: "Ananya Rao",
    designation: "Health & Sanitation Officer",
    mobileMasked: "XXXXXX9452"
  }
];

const DEFAULT_ISSUES = [
  {
    id: "ISS-101",
    officeCode: "GP-HLG-04",
    category: "Water Supply",
    location: "Ward 2, Temple Street",
    title: "Low pressure drinking water supply for 5 days",
    description: "Morning tap water stops within 15 minutes in Ward 2 residential lanes.",
    photoUrl: "",
    status: "Work in Progress",
    upvotes: 14,
    upvotedBy: [],
    reportedBy: "meera.patil@example.com",
    createdAt: Date.now() - 1000 * 60 * 60 * 28,
    handledBy: {
      name: "Raghavendra Kulkarni",
      designation: "Panchayat Development Officer (PDO)",
      credentialId: "KGID-4092",
      remarks: "Valve inspection scheduled with water line operator.",
      updatedAt: Date.now() - 1000 * 60 * 60 * 6
    }
  },
  {
    id: "ISS-102",
    officeCode: "GP-HLG-04",
    category: "Road & Potholes",
    location: "Ward 1, School Cross Road",
    title: "Deep potholes near primary school gate",
    description: "Two-wheelers risk skidding near the main entrance during morning hours.",
    photoUrl: "",
    status: "Resolved",
    upvotes: 22,
    upvotedBy: [],
    reportedBy: "arjun.naik@example.com",
    createdAt: Date.now() - 1000 * 60 * 60 * 72,
    handledBy: {
      name: "Kavita Deshpande",
      designation: "Junior Engineer (Rural Works)",
      credentialId: "KGID-5180",
      remarks: "Potholes patched and leveled with aggregate mix.",
      updatedAt: Date.now() - 1000 * 60 * 60 * 12
    }
  },
  {
    id: "ISS-103",
    officeCode: "MUN-BLR-01",
    category: "Garbage & Sanitation",
    location: "Ward 14, 4th Cross",
    title: "Overflowing waste bin near market lane",
    description: "Garbage bin has not been cleared since yesterday evening.",
    photoUrl: "",
    status: "Reported",
    upvotes: 9,
    upvotedBy: [],
    reportedBy: "deepak.s@example.com",
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    handledBy: null
  }
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        session: null,
        issues: DEFAULT_ISSUES,
        generatedOtp: null
      };
    }
    const parsed = JSON.parse(raw);
    return {
      session: parsed.session || null,
      issues: Array.isArray(parsed.issues) && parsed.issues.length ? parsed.issues : DEFAULT_ISSUES,
      generatedOtp: parsed.generatedOtp || null
    };
  } catch {
    return {
      session: null,
      issues: DEFAULT_ISSUES,
      generatedOtp: null
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const state = loadState();
let citizenFilter = "ALL";
let authorityFilter = "ALL";
let pendingDuplicateConfirmed = false;

// DOM References
const loginView = document.getElementById("loginView");
const citizenPortalView = document.getElementById("citizenPortalView");
const authorityPortalView = document.getElementById("authorityPortalView");
const sessionBar = document.getElementById("sessionBar");
const sessionBadge = document.getElementById("sessionBadge");
const logoutBtn = document.getElementById("logoutBtn");

const citizenLoginForm = document.getElementById("citizenLoginForm");
const citizenEmailInput = document.getElementById("citizenEmail");
const citizenPasswordInput = document.getElementById("citizenPassword");
const citizenLoginError = document.getElementById("citizenLoginError");
const fillCitizenDemoBtn = document.getElementById("fillCitizenDemoBtn");

const authorityLoginForm = document.getElementById("authorityLoginForm");
const officeCodeInput = document.getElementById("officeCodeInput");
const credentialIdInput = document.getElementById("credentialIdInput");
const authorityPasswordInput = document.getElementById("authorityPasswordInput");
const otpInput = document.getElementById("otpInput");
const sendOtpBtn = document.getElementById("sendOtpBtn");
const otpDispatchNotice = document.getElementById("otpDispatchNotice");
const authorityLoginError = document.getElementById("authorityLoginError");
const fillAuthorityDemoBtn = document.getElementById("fillAuthorityDemoBtn");

const complaintForm = document.getElementById("complaintForm");
const complaintOfficeSelect = document.getElementById("complaintOfficeCode");
const complaintCategorySelect = document.getElementById("complaintCategory");
const complaintLocationInput = document.getElementById("complaintLocation");
const complaintTitleInput = document.getElementById("complaintTitle");
const complaintDescriptionInput = document.getElementById("complaintDescription");
const complaintPhotoInput = document.getElementById("complaintPhoto");
const duplicateAlertBox = document.getElementById("duplicateAlertBox");
const forceSubmitBtn = document.getElementById("forceSubmitBtn");

const citizenIssuesList = document.getElementById("citizenIssuesList");
const authorityIssuesList = document.getElementById("authorityIssuesList");
const citizenStats = document.getElementById("citizenStats");
const authorityStats = document.getElementById("authorityStats");
const activeOfficeLabel = document.getElementById("activeOfficeLabel");
const activeOfficerSummary = document.getElementById("activeOfficerSummary");

function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove("hidden");
}

function hideError(el) {
  el.textContent = "";
  el.classList.add("hidden");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

function computePriorityScore(issue) {
  const ageHours = Math.max(1, (Date.now() - issue.createdAt) / (1000 * 60 * 60));
  const statusWeight = issue.status === "Reported" ? 25 : issue.status === "Work in Progress" ? 12 : 0;
  return Math.round(issue.upvotes * 5 + Math.min(ageHours, 72) + statusWeight);
}

// Citizen Login
fillCitizenDemoBtn.addEventListener("click", () => {
  citizenEmailInput.value = "resident@example.com";
  citizenPasswordInput.value = "citizen123";
  hideError(citizenLoginError);
});

citizenLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  hideError(citizenLoginError);

  const email = citizenEmailInput.value.trim().toLowerCase();
  const password = citizenPasswordInput.value;

  if (!email || password.length < 4) {
    showError(citizenLoginError, "Please enter a valid email address and password (minimum 4 characters).");
    return;
  }

  state.session = {
    role: "citizen",
    email
  };
  saveState();
  renderApp();
});

// Authority Login (4 Steps: Office Code + Unique Credential ID + Password + Mobile OTP)
fillAuthorityDemoBtn.addEventListener("click", () => {
  const demo = REGISTERED_OFFICIALS[0];
  officeCodeInput.value = demo.officeCode;
  credentialIdInput.value = demo.credentialId;
  authorityPasswordInput.value = demo.password;
  hideError(authorityLoginError);

  const code = String(Math.floor(100000 + Math.random() * 900000));
  state.generatedOtp = {
    code,
    credentialId: demo.credentialId,
    officeCode: demo.officeCode,
    expiresAt: Date.now() + 5 * 60 * 1000
  };
  otpInput.value = code;
  saveState();
  renderOtpNotice(demo.mobileMasked, code);
});

function renderOtpNotice(mobileMasked, code) {
  otpDispatchNotice.classList.remove("hidden");
  otpDispatchNotice.innerHTML = `
    <span>OTP sent to registered mobile <strong>${escapeHtml(mobileMasked)}</strong> (Demo Code: <strong>${escapeHtml(code)}</strong>)</span>
    <button type="button" id="useOtpBtn" class="btn btn-secondary btn-sm">Auto-Fill OTP</button>
  `;
  const useOtpBtn = document.getElementById("useOtpBtn");
  if (useOtpBtn) {
    useOtpBtn.addEventListener("click", () => {
      otpInput.value = code;
    });
  }
}

sendOtpBtn.addEventListener("click", () => {
  hideError(authorityLoginError);
  const officeCode = officeCodeInput.value.trim().toUpperCase();
  const credentialId = credentialIdInput.value.trim().toUpperCase();

  const official = REGISTERED_OFFICIALS.find(
    (item) => item.officeCode === officeCode && item.credentialId === credentialId
  );

  if (!official) {
    showError(
      authorityLoginError,
      "Invalid Office Code or Unique Official Credential ID. OTP can only be dispatched to a registered official."
    );
    return;
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  state.generatedOtp = {
    code,
    credentialId: official.credentialId,
    officeCode: official.officeCode,
    expiresAt: Date.now() + 5 * 60 * 1000
  };
  saveState();
  renderOtpNotice(official.mobileMasked, code);
});

authorityLoginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  hideError(authorityLoginError);

  const officeCode = officeCodeInput.value.trim().toUpperCase();
  const credentialId = credentialIdInput.value.trim().toUpperCase();
  const password = authorityPasswordInput.value;
  const enteredOtp = otpInput.value.trim();

  if (!officeCode) {
    showError(authorityLoginError, "Step 1 required: Enter your Municipality or Panchayat Office Code.");
    return;
  }
  if (!credentialId) {
    showError(authorityLoginError, "Step 2 required: Enter your Unique Official Credential ID.");
    return;
  }
  if (!password) {
    showError(authorityLoginError, "Step 3 required: Enter your official password.");
    return;
  }

  const official = REGISTERED_OFFICIALS.find(
    (item) =>
      item.officeCode === officeCode &&
      item.credentialId === credentialId &&
      item.password === password
  );

  if (!official) {
    showError(
      authorityLoginError,
      "Access denied: Office Code, Unique Credential ID, or Password does not match an authorized official."
    );
    return;
  }

  const otpRecord = state.generatedOtp;
  if (
    !otpRecord ||
    otpRecord.credentialId !== official.credentialId ||
    otpRecord.officeCode !== official.officeCode ||
    Date.now() > otpRecord.expiresAt
  ) {
    showError(authorityLoginError, "Step 4 required: Click 'Send OTP' to receive a fresh OTP on your mobile.");
    return;
  }

  if (enteredOtp !== otpRecord.code) {
    showError(authorityLoginError, "Invalid 6-digit Mobile OTP. Please check and try again.");
    return;
  }

  state.generatedOtp = null;
  state.session = {
    role: "authority",
    officeCode: official.officeCode,
    officeName: official.officeName,
    credentialId: official.credentialId,
    name: official.name,
    designation: official.designation
  };
  saveState();
  renderApp();
});

logoutBtn.addEventListener("click", () => {
  state.session = null;
  pendingDuplicateConfirmed = false;
  duplicateAlertBox.classList.add("hidden");
  forceSubmitBtn.classList.add("hidden");
  saveState();
  renderApp();
});

// Duplicate Check & Complaint Submission
function findMatchingIssues(officeCode, category, locationText) {
  const locNormalized = locationText.trim().toLowerCase();
  return state.issues.filter((item) => {
    if (item.officeCode !== officeCode || item.category !== category || item.status === "Resolved") {
      return false;
    }
    const existingLoc = item.location.toLowerCase();
    return existingLoc.includes(locNormalized) || locNormalized.includes(existingLoc);
  });
}

function checkDuplicatesPreview() {
  if (pendingDuplicateConfirmed) return;
  const officeCode = complaintOfficeSelect.value;
  const category = complaintCategorySelect.value;
  const locationText = complaintLocationInput.value.trim();

  if (locationText.length < 3) {
    duplicateAlertBox.classList.add("hidden");
    forceSubmitBtn.classList.add("hidden");
    return;
  }

  const matches = findMatchingIssues(officeCode, category, locationText);
  if (matches.length > 0) {
    const first = matches[0];
    duplicateAlertBox.classList.remove("hidden");
    duplicateAlertBox.innerHTML = `
      <strong>Similar Open Issue Found (${escapeHtml(first.id)}):</strong> "${escapeHtml(first.title)}" in ${escapeHtml(first.location)}
      (${first.upvotes} upvotes). You can upvote this existing issue to raise its priority, or click below to submit separately.
    `;
    forceSubmitBtn.classList.remove("hidden");
  } else {
    duplicateAlertBox.classList.add("hidden");
    forceSubmitBtn.classList.add("hidden");
  }
}

complaintOfficeSelect.addEventListener("change", () => {
  pendingDuplicateConfirmed = false;
  checkDuplicatesPreview();
});
complaintCategorySelect.addEventListener("change", () => {
  pendingDuplicateConfirmed = false;
  checkDuplicatesPreview();
});
complaintLocationInput.addEventListener("input", () => {
  pendingDuplicateConfirmed = false;
  checkDuplicatesPreview();
});

forceSubmitBtn.addEventListener("click", () => {
  pendingDuplicateConfirmed = true;
  duplicateAlertBox.classList.add("hidden");
  forceSubmitBtn.classList.add("hidden");
});

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

complaintForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.session || state.session.role !== "citizen") return;

  const officeCode = complaintOfficeSelect.value;
  const category = complaintCategorySelect.value;
  const location = complaintLocationInput.value.trim();
  const title = complaintTitleInput.value.trim();
  const description = complaintDescriptionInput.value.trim();
  const file = complaintPhotoInput.files && complaintPhotoInput.files[0];

  const matches = findMatchingIssues(officeCode, category, location);
  if (matches.length > 0 && !pendingDuplicateConfirmed) {
    checkDuplicatesPreview();
    return;
  }

  const photoUrl = await readFileAsDataUrl(file);
  const newIssue = {
    id: "ISS-" + Math.floor(200 + Math.random() * 800),
    officeCode,
    category,
    location,
    title,
    description,
    photoUrl,
    status: "Reported",
    upvotes: 1,
    upvotedBy: [state.session.email],
    reportedBy: state.session.email,
    createdAt: Date.now(),
    handledBy: null
  };

  state.issues.unshift(newIssue);
  pendingDuplicateConfirmed = false;
  duplicateAlertBox.classList.add("hidden");
  forceSubmitBtn.classList.add("hidden");
  complaintForm.reset();
  saveState();
  renderPortals();
});

function handleUpvote(issueId) {
  if (!state.session || state.session.role !== "citizen") return;
  const userEmail = state.session.email;
  const issue = state.issues.find((item) => item.id === issueId);
  if (!issue) return;

  const alreadyUpvoted = issue.upvotedBy.includes(userEmail);
  if (alreadyUpvoted) {
    issue.upvotedBy = issue.upvotedBy.filter((u) => u !== userEmail);
    issue.upvotes = Math.max(0, issue.upvotes - 1);
  } else {
    issue.upvotedBy.push(userEmail);
    issue.upvotes += 1;
  }
  saveState();
  renderPortals();
}

function handleAuthorityUpdate(issueId) {
  if (!state.session || state.session.role !== "authority") return;
  const issue = state.issues.find((item) => item.id === issueId);
  if (!issue || issue.officeCode !== state.session.officeCode) return;

  const statusSelect = document.getElementById(`status-${issueId}`);
  const remarksInput = document.getElementById(`remarks-${issueId}`);
  const nextStatus = statusSelect ? statusSelect.value : issue.status;
  const remarks = remarksInput ? remarksInput.value.trim() : "";

  issue.status = nextStatus;
  issue.handledBy = {
    name: state.session.name,
    designation: state.session.designation,
    credentialId: state.session.credentialId,
    remarks: remarks || `Status updated to ${nextStatus}.`,
    updatedAt: Date.now()
  };

  saveState();
  renderPortals();
}

function renderOfficerStamp(issue) {
  if (!issue.handledBy) return "";
  const isResolved = issue.status === "Resolved";
  const stampClass = isResolved ? "officer-stamp" : "officer-stamp progress-stamp";
  const label = isResolved ? "Solved & Verified By" : "Action Taken By";
  return `
    <div class="${stampClass}">
      <strong>${label}:</strong> ${escapeHtml(issue.handledBy.name)}
      (${escapeHtml(issue.handledBy.designation)} | ID: <strong>${escapeHtml(issue.handledBy.credentialId)}</strong>)
      <br />
      <span>Remarks: ${escapeHtml(issue.handledBy.remarks)}</span>
    </div>
  `;
}

function renderStats(container, list) {
  const total = list.length;
  const reported = list.filter((i) => i.status === "Reported").length;
  const progress = list.filter((i) => i.status === "Work in Progress").length;
  const resolved = list.filter((i) => i.status === "Resolved").length;

  container.innerHTML = `
    <div class="stat-pill"><strong>${total}</strong> Total</div>
    <div class="stat-pill"><strong>${reported}</strong> Reported</div>
    <div class="stat-pill"><strong>${progress}</strong> Work in Progress</div>
    <div class="stat-pill"><strong>${resolved}</strong> Resolved</div>
  `;
}

function renderCitizenPortal() {
  renderStats(citizenStats, state.issues);

  const filtered = state.issues.filter((item) =>
    citizenFilter === "ALL" ? true : item.status === citizenFilter
  );

  if (filtered.length === 0) {
    citizenIssuesList.innerHTML = `<p class="muted">No civic issues match this filter.</p>`;
    return;
  }

  const currentEmail = state.session && state.session.email;

  citizenIssuesList.innerHTML = filtered
    .map((issue) => {
      const hasUpvoted = currentEmail && issue.upvotedBy.includes(currentEmail);
      const photoHtml = issue.photoUrl
        ? `<img src="${issue.photoUrl}" alt="Issue photo" class="issue-photo" />`
        : "";

      return `
        <article class="issue-card">
          <div class="issue-top">
            <div class="issue-category-row">
              <span class="category-tag">${escapeHtml(issue.category)}</span>
              <span class="office-tag">${escapeHtml(issue.officeCode)}</span>
              <span class="priority-tag">Priority Score: ${computePriorityScore(issue)}</span>
            </div>
            <span class="status-badge status-${issue.status}">${escapeHtml(issue.status)}</span>
          </div>
          <h4 class="issue-title">${escapeHtml(issue.title)}</h4>
          <div class="issue-meta">
            <strong>${escapeHtml(issue.id)}</strong> • Location: ${escapeHtml(issue.location)}
          </div>
          <p>${escapeHtml(issue.description)}</p>
          ${photoHtml}
          ${renderOfficerStamp(issue)}
          <div class="issue-actions">
            <button
              type="button"
              class="upvote-btn ${hasUpvoted ? "upvoted" : ""}"
              data-upvote-id="${escapeHtml(issue.id)}"
            >
              ▲ Upvote Repeated Issue (${issue.upvotes})
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  citizenIssuesList.querySelec
