const sessionPromise = fetch("/api/me")
   .then(r => r.json())
   .catch(() => ({ logged_in: false }));

async function loadSettings() {
   const session = await sessionPromise;
   if (!session.logged_in) return null;
   
   const res = await fetch("/api/settings");
   if (!res.ok) return null;
   return await res.json();
}

async function saveSettings(obj) {
   const session = await sessionPromise;
   if (!session.logged_in) return null;

   await fetch("/api/settings", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(obj)
   });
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
   document.documentElement.classList.toggle("light", theme === "light");
   localStorage.setItem(THEME_STORAGE_KEY, theme);
   updateThemeButton();
}

function toggleTheme(){
   const newTheme = getCurrentTheme() === "dark" ? "light" : "dark";
   applyTheme(newTheme);
   saveSettings({tema: newTheme}).catch(() => {});
}

updateThemeButton();

loadSettings().then(settings => {
   if (settings?.tema) applyTheme(settings.tema);
})
.catch(() => {});

document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);