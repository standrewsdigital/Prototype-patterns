let chosenLevel = "";
const modalOverlay = document.getElementById("applicationModal");
const modalContent = document.getElementById("modalContent");
const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");

function openModal() {
  modalOverlay.style.display = "flex";
  // Slight delay to allow CSS transitions to catch the display change
  setTimeout(() => {
    modalOverlay.style.opacity = "1";
    modalContent.style.transform = "translateY(0)";
  }, 10);

  step1.classList.add("active");
  step2.classList.remove("active");
}

function closeModal() {
  modalOverlay.style.opacity = "0";
  modalContent.style.transform = "translateY(20px)";

  // Wait for animation to complete before hiding
  setTimeout(() => {
    modalOverlay.style.display = "none";
  }, 300);
}

function selectLevel(level) {
  chosenLevel = level;
  document.getElementById("displayLevel").innerText = level;

  step1.classList.remove("active");
  step2.classList.add("active");
}

function goBack() {
  step2.classList.remove("active");
  step1.classList.add("active");
}

function submitApplication(date) {
  alert(
    "Redirecting to the application portal for " +
      chosenLevel +
      " starting " +
      date +
      "...",
  );
  closeModal();
}

// Close modal when clicking on the dark overlay background
window.onclick = function (event) {
  if (event.target === modalOverlay) {
    closeModal();
  }
};
