/* =========================================================
   customize.js — Theme Lab page only.
   Every control applies its change to the page right away.
   "Save for every page" stores the settings so theme.js
   applies them on the rest of the site.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("theme-form");
  var schemeSelect = document.getElementById("scheme");
  var sizeRange = document.getElementById("size");
  var sizeOutput = document.getElementById("size-output");
  var gridToggle = document.getElementById("grid");
  var accentPicker = document.getElementById("accent");
  var accentReset = document.getElementById("accent-reset");
  var taglineInput = document.getElementById("tagline");
  var randomButton = document.getElementById("randomize");
  var resetButton = document.getElementById("reset");
  var statusLine = document.getElementById("lab-status");

  var previewTitle = document.getElementById("preview-title");
  var metaScheme = document.getElementById("meta-scheme");
  var metaFont = document.getElementById("meta-font");
  var metaSize = document.getElementById("meta-size");
  var metaAccent = document.getElementById("meta-accent");

  var DEFAULT_PREVIEW_TITLE = previewTitle.textContent;

  // Fill the dropdown from the shared scheme list in theme.js
  Object.keys(SCHEMES).forEach(function (key) {
    var option = document.createElement("option");
    option.value = key;
    option.textContent = SCHEMES[key].name;
    schemeSelect.appendChild(option);
  });

  // Start from whatever the visitor saved last time
  var current = loadTheme();
  setControls(current);
  refresh();

  // ---------- Read and write the form ----------
  function readControls() {
    var checkedFont = form.querySelector('input[name="headFont"]:checked');
    return {
      scheme: schemeSelect.value,
      headFont: checkedFont ? checkedFont.value : "wide",
      size: Number(sizeRange.value),
      grid: gridToggle.checked,
      accent: current.accent,          // only set when the picker is used
      tagline: taglineInput.value.trim()
    };
  }

  function setControls(theme) {
    schemeSelect.value = theme.scheme;
    var radio = form.querySelector('input[name="headFont"][value="' + theme.headFont + '"]');
    if (radio) { radio.checked = true; }
    sizeRange.value = theme.size;
    gridToggle.checked = theme.grid;
    accentPicker.value = theme.accent || SCHEMES[theme.scheme].accent;
    taglineInput.value = theme.tagline;
  }

  // Apply to the page and update the preview panel's readout
  function refresh() {
    applyTheme(current);
    var scheme = SCHEMES[current.scheme];

    sizeOutput.textContent = current.size + " px";
    previewTitle.textContent = current.tagline || DEFAULT_PREVIEW_TITLE;

    metaScheme.textContent = scheme.name;
    metaFont.textContent = HEAD_FONTS[current.headFont].name;
    metaSize.textContent = current.size + " px";
    metaAccent.textContent = (current.accent || scheme.accent).toUpperCase() +
      (current.accent ? " (custom)" : " (scheme default)");
  }

  function update(message) {
    current = readControls();
    refresh();
    statusLine.textContent = message || "Previewing changes. Save them to keep this look on every page.";
  }

  // ---------- Event handlers ----------

  // Dropdown: a new scheme brings its own accent color
  schemeSelect.addEventListener("change", function () {
    current.accent = "";
    accentPicker.value = SCHEMES[schemeSelect.value].accent;
    update();
  });

  // Radio buttons for the heading typeface
  form.querySelectorAll('input[name="headFont"]').forEach(function (radio) {
    radio.addEventListener("change", function () { update(); });
  });

  // Slider updates while it is being dragged
  sizeRange.addEventListener("input", function () { update(); });

  // Checkbox for the background grid
  gridToggle.addEventListener("change", function () {
    update(gridToggle.checked ? "Grid on. The page now sits on graph paper." : "Grid off.");
  });

  // Color picker overrides the scheme's accent
  accentPicker.addEventListener("input", function () {
    current.accent = accentPicker.value;
    update();
  });

  accentReset.addEventListener("click", function () {
    current.accent = "";
    accentPicker.value = SCHEMES[schemeSelect.value].accent;
    update("Accent color set back to the scheme default.");
  });

  // Text box: the preview headline changes as you type
  taglineInput.addEventListener("input", function () {
    if (taglineInput.value.length > 90) {
      taglineInput.value = taglineInput.value.slice(0, 90);
    }
    update();
  });

  // "Surprise me" picks a random scheme, font and size
  randomButton.addEventListener("click", function () {
    var schemeKeys = Object.keys(SCHEMES);
    var fontKeys = Object.keys(HEAD_FONTS);
    var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

    current.scheme = pick(schemeKeys);
    current.headFont = pick(fontKeys);
    current.size = 15 + Math.floor(Math.random() * 6);   // 15 to 20 px
    current.grid = Math.random() < 0.5;
    current.accent = "";
    setControls(current);
    refresh();
    statusLine.textContent = "Random theme: " + SCHEMES[current.scheme].name + " with " +
      HEAD_FONTS[current.headFont].name.toLowerCase() + " headings.";
  });

  // Reset clears saved settings and returns to the original design
  resetButton.addEventListener("click", function () {
    clearTheme();
    current = Object.assign({}, DEFAULT_THEME);
    setControls(current);
    refresh();
    statusLine.textContent = "Reset. Every page is back to the original design.";
  });

  // Submitting the form saves the theme for the whole site
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    current = readControls();
    refresh();
    if (saveTheme(current)) {
      statusLine.textContent = "Saved. Visit any page to see your theme there.";
    } else {
      statusLine.textContent = "This browser blocked saving, so the theme lasts only on this page. Allow site storage to keep it.";
    }
  });
});
