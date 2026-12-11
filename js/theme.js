/* =========================================================
   theme.js — loaded in the <head> of every page.
   Reads the visitor's saved Theme Lab settings and applies
   them before the page draws, so the chosen look carries
   across the whole site.
   ========================================================= */

// Color schemes shared by every page and by the Theme Lab
var SCHEMES = {
  crimson: { name: "Tuskegee crimson", paper: "#eef0f3", surface: "#ffffff", ink: "#18202d", muted: "#566070", line: "#c8cdd5", accent: "#9b1b30", accent2: "#d9a21b", onAccent: "#ffffff" },
  nightwatch: { name: "Night watch", paper: "#141a24", surface: "#1d2533", ink: "#e8ecf2", muted: "#9aa5b5", line: "#344055", accent: "#f2b134", accent2: "#5cc8d6", onAccent: "#141a24" },
  harbor: { name: "Harbor", paper: "#e7f0ef", surface: "#f7fbfa", ink: "#0f2e33", muted: "#4d6b6f", line: "#b9cfcd", accent: "#1f6f78", accent2: "#e0703b", onAccent: "#ffffff" },
  paper: { name: "Plain paper", paper: "#ffffff", surface: "#f4f4f4", ink: "#000000", muted: "#444444", line: "#bbbbbb", accent: "#0040c8", accent2: "#000000", onAccent: "#ffffff" }
};

// Heading font choices for the radio buttons
var HEAD_FONTS = {
  wide: { name: "Wide grotesque", family: '"Archivo", "Arial Narrow", Arial, sans-serif', stretch: "125%", weight: "850" },
  serif: { name: "Book serif", family: '"Source Serif 4", Georgia, serif', stretch: "100%", weight: "700" },
  mono: { name: "Terminal mono", family: '"IBM Plex Mono", Consolas, monospace', stretch: "100%", weight: "600" }
};

var DEFAULT_THEME = { scheme: "crimson", headFont: "wide", size: 17, grid: false, accent: "", tagline: "" };
var STORAGE_KEY = "solomon-portfolio-theme";

// localStorage can be missing or blocked, so every call is guarded
function loadTheme() {
  try {
    var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      return Object.assign({}, DEFAULT_THEME, saved);
    }
  } catch (e) { /* fall back to the default theme */ }
  return Object.assign({}, DEFAULT_THEME);
}

function saveTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    return true;
  } catch (e) {
    return false;
  }
}

function clearTheme() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* nothing to clear */ }
}

// Write a theme object onto the page as CSS variables
function applyTheme(theme) {
  var root = document.documentElement;
  var s = SCHEMES[theme.scheme] || SCHEMES.crimson;
  var f = HEAD_FONTS[theme.headFont] || HEAD_FONTS.wide;

  root.style.setProperty("--paper", s.paper);
  root.style.setProperty("--surface", s.surface);
  root.style.setProperty("--ink", s.ink);
  root.style.setProperty("--muted", s.muted);
  root.style.setProperty("--line", s.line);
  root.style.setProperty("--accent", theme.accent || s.accent);
  root.style.setProperty("--accent-2", s.accent2);
  root.style.setProperty("--on-accent", s.onAccent);

  root.style.setProperty("--font-head", f.family);
  root.style.setProperty("--head-stretch", f.stretch);
  root.style.setProperty("--head-weight", f.weight);

  root.style.setProperty("--base", theme.size + "px");
  root.setAttribute("data-grid", theme.grid ? "on" : "off");
}

applyTheme(loadTheme());

// Once the page exists, swap in a custom home-page tagline if one was saved
document.addEventListener("DOMContentLoaded", function () {
  var theme = loadTheme();
  var tagline = document.getElementById("hero-tagline");
  if (tagline && theme.tagline) {
    tagline.textContent = theme.tagline;
  }
  var year = document.getElementById("year");
  if (year) { year.textContent = new Date().getFullYear(); }
});
