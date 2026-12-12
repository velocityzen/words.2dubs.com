// Theme: follow the system until the reader picks one; then remember it.
(function () {
  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  var system = window.matchMedia("(prefers-color-scheme: dark)");

  // This piece is locked to light or dark: nothing to switch.
  if (root.hasAttribute("data-locked")) return;

  function current() {
    return root.dataset.theme || (system.matches ? "dark" : "light");
  }

  function render() {
    var next = current() === "dark" ? "light" : "dark";
    button.textContent = next;
    button.setAttribute("aria-label", "Switch to " + next + " theme");
  }

  button.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    render();
  });

  // Keep the label right if the system theme changes and no choice is saved.
  system.addEventListener("change", render);

  button.hidden = false;
  render();
})();
