const consultation = document.querySelector("#consultation");
consultation.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = new FormData(consultation);
  if (String(fields.get("company_website") || "").trim()) return;
  if (consultation.dataset.endpoint) {
    const button = consultation.querySelector('button[type="submit"]');
    const status = document.querySelector('#consultation-status');
    const showStatus = (message, state) => {
      status.textContent = message;
      status.dataset.state = state;
      status.hidden = false;
    };
    button.disabled = true;
    consultation.setAttribute('aria-busy', 'true');
    showStatus('Sending your request…', 'pending');
    try {
      const tokenResponse = await fetch(consultation.dataset.endpoint, {credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}});
      const token = await tokenResponse.json();
      if (!tokenResponse.ok || !token.csrf) throw new Error(token.message || 'The form is unavailable. Please call +63 917 125 3734 or email malldelawsecretary@gmail.com.');
      fields.set('csrf', token.csrf);
      const response = await fetch(consultation.dataset.endpoint, {method:'POST',body:fields,credentials:'same-origin',headers:{Accept:'application/json'}});
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.message || 'Your request could not be sent. Please try again or call the office.');
      showStatus('Your consultation request has been sent. Our office will contact you to confirm the schedule.', 'success');
      consultation.reset();
      consultation.dispatchEvent(new Event('reset-complete'));
    } catch (error) {
      showStatus(error.message || 'Your request could not be sent. Your entries are still here; please try again or contact the office.', 'error');
    } finally {
      button.disabled = false;
      consultation.removeAttribute('aria-busy');
      status.focus();
    }
    return;
  }
  const name = String(fields.get("name")).trim();
  if (!name) {
    const input = consultation.elements.name;
    input.setCustomValidity("Enter your name.");
    input.reportValidity();
    return;
  }
  const service = fields.get("service");
  const schedule = String(fields.get("schedule")).trim();
  const lines = [
    "Good day,",
    "",
    "I would like to request a consultation.",
    "",
    `Name: ${name}`,
    `Email: ${String(fields.get("email")).trim()}`,
    `Phone: ${String(fields.get("phone")).trim()}`,
    `Practice area: ${service}`,
    `Preferred lawyer: ${fields.get("lawyer") || "No preference"}`,
    `Consultation format: ${fields.get("format")}`,
  ];
  const preferredTime = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(new Date(schedule + "+08:00"));
  lines.push(`Preferred date and time: ${preferredTime} (Philippine time)`);
  const concern = String(fields.get("concern") || "").trim();
  if (concern) lines.push("", "Brief Background of Your Legal Concern:", concern);
  const subject = encodeURIComponent(`Consultation request — ${service}`);
  const body = encodeURIComponent(lines.join("\r\n"));
  window.location.href = `mailto:malldelawsecretary@gmail.com,malldelawoffice@gmail.com?subject=${subject}&body=${body}`;
});
consultation.elements.name.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
});
consultation.hidden = false;

document.querySelectorAll(".service-inquiry").forEach((link) => {
  link.addEventListener("click", () => {
    consultation.elements.service.value = link.dataset.service;
  });
});

const formerServices = {
  "Corporate Formation and Registration": "Corporation Law",
  "Corporate Secretarial Services": "Corporation Law",
  "Correction of Birth Records and Company Information": "Special Proceedings",
  "Retained Legal Officer": "Retainership",
  "Other": "Other areas",
};
const serviceParameter = new URLSearchParams(window.location.search).get("service");
const requestedService = formerServices[serviceParameter] || serviceParameter;
const serviceSelect = consultation.elements.service;
if (requestedService && Array.from(serviceSelect.options).some((option) => option.value === requestedService)) {
  serviceSelect.value = requestedService;
}

const consultationFormat = consultation.elements.format;
const formatNote = document.querySelector("#consultation-format-note");

function updateConsultationFormat() {
  const isOnline = consultationFormat.value === "Online via Google Meet";
  formatNote.hidden = !isOnline;
  if (isOnline) {
    consultationFormat.setAttribute("aria-describedby", formatNote.id);
  } else {
    consultationFormat.removeAttribute("aria-describedby");
  }
}

consultationFormat.addEventListener("change", updateConsultationFormat);
window.addEventListener("pageshow", updateConsultationFormat);
updateConsultationFormat();

// Main practice cards open service dialogs. Featured links scroll to the cards.
function openPracticeDialog(id) {
  const target = document.getElementById(id);
  const article = target?.closest("#practice article");
  const practiceId = article?.id || id;
  const dialog = document.getElementById("practice-dialog-" + practiceId);
  if (!dialog || dialog.open) return;
  document.querySelectorAll(".practice-dialog[open]").forEach((openDialog) => openDialog.close());
  dialog.showModal();
}

document.querySelectorAll(".practice-trigger").forEach((trigger) => {
  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    openPracticeDialog(trigger.dataset.practiceId);
  });
});

document.querySelectorAll(".practice-dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) dialog.close();
  });
  dialog.querySelector(".service-inquiry").addEventListener("click", () => dialog.close());
});



// Keep the calendar visible and consistent across supported browsers.
const scheduleInput = consultation.elements.schedule;
const schedulePicker = document.getElementById("schedule-picker");
const monthTitle = document.getElementById("calendar-month");
const calendarDays = document.getElementById("calendar-days");
const pickerTime = document.getElementById("picker-time");
const applySchedule = document.getElementById("apply-schedule");
const officeDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date());
let selectedDay = "";
let viewYear;
let viewMonth;

for (let hour = 0; hour < 24; hour += 1) {
  for (const minute of ["00", "30"]) {
    const value = String(hour).padStart(2, "0") + ":" + minute;
    const label = (hour % 12 || 12) + ":" + minute + (hour < 12 ? " AM" : " PM");
    pickerTime.add(new Option(label, value));
  }
}

function renderCalendar() {
  const first = new Date(Date.UTC(viewYear, viewMonth, 1));
  monthTitle.textContent = new Intl.DateTimeFormat("en-PH", {
    month: "long", year: "numeric", timeZone: "UTC",
  }).format(first);
  calendarDays.replaceChildren();
  for (let blank = 0; blank < first.getUTCDay(); blank += 1) {
    calendarDays.append(document.createElement("span"));
  }
  const total = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  for (let day = 1; day <= total; day += 1) {
    const value = viewYear + "-" + String(viewMonth + 1).padStart(2, "0") +
      "-" + String(day).padStart(2, "0");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(day);
    button.setAttribute("aria-label", monthTitle.textContent + " " + day);
    button.setAttribute("aria-pressed", String(value === selectedDay));
    button.disabled = value < officeDate;
    button.addEventListener("click", () => {
      selectedDay = value;
      calendarDays.querySelectorAll("button").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      applySchedule.disabled = !pickerTime.value;
    });
    calendarDays.append(button);
  }
}

function openSchedulePicker(event) {
  event.preventDefault();
  const current = scheduleInput.value;
  const parts = (current ? current.slice(0, 10) : officeDate).split("-").map(Number);
  selectedDay = current.slice(0, 10);
  viewYear = parts[0];
  viewMonth = parts[1] - 1;
  pickerTime.value = current.slice(11, 16);
  applySchedule.disabled = !selectedDay || !pickerTime.value;
  renderCalendar();
  if (!schedulePicker.open) schedulePicker.showModal();
}
scheduleInput.addEventListener("click", openSchedulePicker);
scheduleInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") openSchedulePicker(event);
});
document.getElementById("previous-month").addEventListener("click", () => {
  const date = new Date(Date.UTC(viewYear, viewMonth - 1, 1));
  viewYear = date.getUTCFullYear();
  viewMonth = date.getUTCMonth();
  renderCalendar();
});
document.getElementById("next-month").addEventListener("click", () => {
  const date = new Date(Date.UTC(viewYear, viewMonth + 1, 1));
  viewYear = date.getUTCFullYear();
  viewMonth = date.getUTCMonth();
  renderCalendar();
});
pickerTime.addEventListener("change", () => {
  applySchedule.disabled = !selectedDay || !pickerTime.value;
});
applySchedule.addEventListener("click", () => {
  if (!selectedDay || !pickerTime.value) return;
  scheduleInput.value = selectedDay + "T" + pickerTime.value;
  scheduleInput.dispatchEvent(new Event("change", { bubbles: true }));
  schedulePicker.close();
});
document.getElementById("close-schedule").addEventListener("click", () => schedulePicker.close());

schedulePicker.addEventListener("click", (event) => {
  if (event.target !== schedulePicker) return;
  const bounds = schedulePicker.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (outside) schedulePicker.close();
});

consultation.addEventListener("reset-complete", () => { updateConsultationFormat(); });
