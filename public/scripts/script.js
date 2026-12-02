async function loadSettings() {
   const res = await fetch("/api/settings");
   if (!res.ok) return null;
   return await res.json();
}

async function saveSettings(obj) {
   await fetch("/api/settings", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify(obj)
   });
}

let isLoggedIn = false;

fetch("/api/me")
   .then(r => r.json())
   .then(data => {
      isLoggedIn = data.logged_in;
   });

document.addEventListener("DOMContentLoaded", () => {

   function updateThemeIcon(){
      const icon = document.querySelector("#theme-toggle i.material-icons");
      const paragraph = document.querySelector("#theme-toggle p.mainParagraph");
      if (!icon) return;
      if (document.body.classList.contains("light")) {
         icon.textContent = "sunny"; // sole
         paragraph.textContent = "Tema chiaro";
      } else {
         icon.textContent = "bedtime"; // luna
         paragraph.textContent = "Tema scuro";
      }
   }

   function toggleTheme(){
      document.documentElement.classList.toggle("light");
      const tema = document.documentElement.classList.contains("light") ? "light" : "dark";
      if (typeof saveSettings === "function") saveSettings({ tema });
      else localStorage.setItem("tema", tema);
      updateThemeIcon();
   }

   if (typeof loadSettings === "function") {
   loadSettings().then(settings => {
      if (settings?.tema === "light") document.body.classList.add("light");
   }).catch(() => {
      if (localStorage.getItem("tema") === "light") document.body.classList.add("light");
   });
   } else if (localStorage.getItem("tema") === "light") {
      document.body.classList.add("light");
   }
   updateThemeIcon();

   document.getElementById("theme-toggle")?.addEventListener("click", toggleTheme);
});

