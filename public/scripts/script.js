const sessionPromise = fetch("/api/me")
   .then(r => r.json())
   .catch(() => ({ logged_in: false }));

const SETTINGS_STORAGE_KEY = "settings";

function readLocalSettings() {
   try {
      return JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY)) || {};
   } catch {
      return {};
   }
}

async function loadSettings() {
   const session = await sessionPromise;
   if (!session.logged_in) return readLocalSettings();
   
   const res = await fetch("/api/settings");
   if (!res.ok) return null;
   return await res.json();
}

async function saveSettings(obj) {
   const session = await sessionPromise;

   if (!session.logged_in) {
      const settings = { ...readLocalSettings(), ...obj };
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      return;
   }

   await fetch("/api/settings", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(obj)
   });
}

function toLocalISODate(date = new Date()) {
   const year = date.getFullYear();
   const month = String(date.getMonth() + 1).padStart(2, "0");
   const day = String(date.getDate()).padStart(2, "0");
   return `${year}-${month}-${day}`;
}

const THEME_STORAGE_KEY = "theme";

function getCurrentTheme() {
   return document.documentElement.classList.contains("light")? "light" : "dark";
}

function updateThemeButton(){
   const icon  = document.querySelector("#theme-toggle .material-icons");
   const label = document.querySelector("#theme-toggle .theme-label");
   
   if (!icon || !label) return;
   
   if (getCurrentTheme() === "dark") {
      icon.textContent = "bedtime";
      label.textContent = "Tema Scuro";
   } else {
      icon.textContent = "sunny";
      label.textContent = "Tema Chiaro";
   }
}

function applyTheme(theme) {
   const previousTheme = getCurrentTheme();

   document.documentElement.classList.toggle("light", theme === "light");
   localStorage.setItem(THEME_STORAGE_KEY, theme);
   updateThemeButton();

   if (theme !== previousTheme) {
      document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
   }
}

function toggleTheme(){
   const newTheme = getCurrentTheme() === "dark" ? "light" : "dark";
   applyTheme(newTheme);
   saveSettings({theme: newTheme}).catch(() => {});
}

updateThemeButton();

loadSettings().then(settings => {
   if (settings?.theme) applyTheme(settings.theme);
})
.catch(() => {});

document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);