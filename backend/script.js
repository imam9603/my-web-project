let currentSlide = 0;
const slides = document.querySelectorAll(".slide");
const progressBar = document.getElementById("progressBar");
const steps = document.querySelectorAll(".step");
let generatedOTP = "";
let timerInterval;

window.addEventListener("load", () => {
  // Populate years and days
  const yearSelect = document.getElementById("birthYear");
  const currentYear = new Date().getFullYear();
  for (let y = currentYear; y >= 1905; y--) {
    yearSelect.innerHTML += `<option value="${y}">${y}</option>`;
  }
  for (let d = 1; d <= 31; d++) {
    document.getElementById("birthDay").innerHTML += `<option value="${d}">${d}</option>`;
  }

  loadFromLocalStorage();
  showSlide(currentSlide);
});

function showSlide(n) {
  slides.forEach(s => s.classList.remove("active"));
  slides[n].classList.add("active");
  steps.forEach((s, i) => s.classList.toggle("active", i === n));
  progressBar.style.width = ((n + 1) / slides.length * 100) + "%";
  saveToLocalStorage();
}

function nextSlide() {
  if (validateCurrentSlide()) {
    if (currentSlide < slides.length - 1) {
      currentSlide++;
      showSlide(currentSlide);
    }
  }
}

function prevSlide() {
  if (currentSlide > 0) {
    currentSlide--;
    showSlide(currentSlide);
    clearErrors();
  }
}

function validateCurrentSlide() {
  clearErrors();
  let valid = true;

  if (currentSlide === 0) {
    if (!document.getElementById("firstName").value.trim()) { showError("firstName", "What's your first name?"); valid = false; }
    if (!document.getElementById("lastName").value.trim()) { showError("lastName", "What's your surname?"); valid = false; }
  }

  if (currentSlide === 1) {
    const m = document.getElementById("birthMonth").value;
    const d = document.getElementById("birthDay").value;
    const y = document.getElementById("birthYear").value;
    if (!m || !d || !y) {
      showError("birthMonth", "Please select your full date of birth");
      valid = false;
    } else {
      const age = new Date().getFullYear() - y;
      if (age < 13) {
        showError("birthYear", "You must be at least 13 years old");
        valid = false;
      }
    }
  }

  if (currentSlide === 2 && !document.querySelector('input[name="gender"]:checked')) {
    showError("gender", "Please select your gender");
    valid = false;
  }

  if (currentSlide === 3) {
    const val = document.getElementById("emailOrPhone").value.trim();
    const emailValid = /^\S+@\S+\.\S+$/.test(val);
    const phoneValid = /^\+?\d{10,15}$/.test(val.replace(/\s/g, ''));
    if (!val || (!emailValid && !phoneValid)) {
      showError("emailOrPhone", "Please enter a valid mobile number or email address");
      valid = false;
    }
  }

  if (currentSlide === 5 && document.getElementById("password").value.length < 6) {
    showError("password", "Your password must be at least 6 characters");
    valid = false;
  }

  return valid;
}

function showError(fieldId, message) {
  const field = document.getElementById(fieldId);
  field.classList.add("error");
  const error = document.createElement("div");
  error.className = "error-msg";
  error.textContent = message;
  field.parentNode.appendChild(error);
}

function clearErrors() {
  document.querySelectorAll(".error-msg").forEach(e => e.remove());
  document.querySelectorAll(".error").forEach(e => e.classList.remove("error"));
}

// OTP Functions
function sendOTP() {
  if (!validateCurrentSlide()) return;

  generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
  const contact = document.getElementById("emailOrPhone").value.trim();
  
  const masked = contact.includes("@")
    ? contact.replace(/^(.{2}).*(@.*)$/, "$1•••$2")
    : contact.replace(/(\d{3})\d{4}(\d{3})/, "$1•••$2");

  document.getElementById("maskedContact").textContent = masked;
  alert(`Verification code sent!\n\nYour code: ${generatedOTP}\n\n(In real app: sent via SMS/email)`);

  startTimer();
  nextSlide();
}

function startTimer() {
  let time = 60;
  const timerEl = document.getElementById("timer");
  const btn = document.getElementById("resendBtn");
  btn.disabled = true;

  timerInterval = setInterval(() => {
    time--;
    timerEl.textContent = time + "s";
    if (time <= 0) {
      clearInterval(timerInterval);
      btn.disabled = false;
      btn.innerHTML = "Resend code";
    }
  }, 1000);
}

function resendOTP() {
  generatedOTP = String(Math.floor(100000 + Math.random() * 900000));
  alert(`New code sent: ${generatedOTP}`);
  startTimer();
}

function verifyOTP() {
  const entered = Array.from(document.querySelectorAll(".otp-digit"))
    .map(input => input.value)
    .join("");

  if (entered.length !== 6) {
    alert("Please enter the full 6-digit code");
    return;
  }

  if (entered === generatedOTP) {
    alert("Phone/email verified successfully!");
    nextSlide();
  } else {
    alert("Incorrect code. Please try again.");
    document.querySelectorAll(".otp-digit").forEach(i => i.value = "");
    document.querySelector(".otp-digit").focus();
  }
}

// Auto-move in OTP
document.querySelectorAll(".otp-digit").forEach((digit, idx, arr) => {
  digit.addEventListener("input", () => {
    if (digit.value && idx < 5) arr[idx + 1].focus();
  });
  digit.addEventListener("keydown", e => {
    if (e.key === "Backspace" && !digit.value && idx > 0) {
      arr[idx - 1].focus();
    }
  });
});

function submitForm() {
  if (!validateCurrentSlide()) return;

  const btn = document.getElementById("submitBtn");
  btn.disabled = true;
  btn.textContent = "Creating Account...";

  setTimeout(() => {
    alert("Welcome to Facebook!\nYour account has been created successfully!");
    localStorage.removeItem("fbSignupData");
    document.getElementById("multiForm").reset();
    currentSlide = 0;
    showSlide(0);
    btn.disabled = false;
    btn.textContent = "Sign Up";
  }, 1800);
}

// localStorage Save/Load
function saveToLocalStorage() {
  const data = {
    firstName: document.getElementById("firstName")?.value || "",
    lastName: document.getElementById("lastName")?.value || "",
    birthMonth: document.getElementById("birthMonth")?.value || "",
    birthDay: document.getElementById("birthDay")?.value || "",
    birthYear: document.getElementById("birthYear")?.value || "",
    gender: document.querySelector('input[name="gender"]:checked')?.value || "",
    emailOrPhone: document.getElementById("emailOrPhone")?.value || "",
    currentSlide
  };
  localStorage.setItem("fbSignupData", JSON.stringify(data));
}

function loadFromLocalStorage() {
  const saved = localStorage.getItem("fbSignupData");
  if (!saved) return;
  const d = JSON.parse(saved);

  ["firstName", "lastName", "birthMonth", "birthDay", "birthYear", "emailOrPhone"].forEach(id => {
    if (d[id]) document.getElementById(id).value = d[id];
  });
  if (d.gender) document.querySelector(`input[value="${d.gender}"]`).checked = true;
  currentSlide = d.currentSlide || 0;
  showSlide(currentSlide);
}

// Auto-save
document.querySelectorAll("input, select").forEach(el => {
  el.addEventListener("input", saveToLocalStorage);
  el.addEventListener("change", saveToLocalStorage);
});