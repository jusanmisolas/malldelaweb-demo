document.querySelectorAll(".mobile-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    link.closest(".mobile-nav").open = false;
  });
});

document.querySelectorAll(".mobile-nav").forEach((menu) => {
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
});

// Dismiss an open mobile menu when the visitor returns to the page.
document.addEventListener("click", (event) => {
  document.querySelectorAll(".mobile-nav[open]").forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
