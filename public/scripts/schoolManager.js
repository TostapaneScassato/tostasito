document.addEventListener("DOMContentLoaded", () => {
   let percentToShow = -1;

   const canvas = document.getElementById("pieChart");
   if (canvas) {
      const ctx = canvas.getContext("2d");
      const rotation = -Math.PI/2;
      
      // date
      const startDate = new Date("2026-09-15");
      const endDate = new Date("2027-06-05");
      const today = new Date();

      // calculate total days and past days
      const totalDays = Math.floor((endDate - startDate) / (1000*60*60*24));
      let daysPassed = Math.floor((today - startDate) / (1000*60*60*24));
      //if(daysPassed < 0) daysPassed = 0;
      if(daysPassed > totalDays) daysPassed = totalDays;

      // calculate angle in radians
      const passedAngle = (daysPassed / totalDays) * 2 * Math.PI;
      
      const drawPieChart = () => {
         const styles = getComputedStyle(document.documentElement);
         const centerX = canvas.width / 2;
         const centerY = canvas.height/ 2;
         const radius = canvas.width  / 2;

         ctx.clearRect(0, 0, canvas.width, canvas.height);

         // passed days
         ctx.beginPath();
         ctx.moveTo(centerX, centerY);
         ctx.arc(centerX, centerY, radius, rotation, passedAngle + rotation);
         ctx.closePath();
         ctx.fillStyle = styles.getPropertyValue("--pie-passed").trim();
         ctx.fill();

         // remaining days
         ctx.beginPath();
         ctx.moveTo(centerX, centerY);
         ctx.arc(centerX, centerY, radius, passedAngle + rotation, 2 * Math.PI + rotation);
         ctx.closePath();
         ctx.fillStyle = styles.getPropertyValue("--pie-remaining").trim();
         ctx.fill();
      }

      drawPieChart();
      document.addEventListener("themechange", drawPieChart);
      
      const holidays = [
         ["ll'inizio della scuola :(", "2026-09-15"],
         ["lla commemorazione dei defunti", "2026-11-02"],
         ["l Patrono di Scandiano", "2026-11-25"],
         ["ll'Immacolata Concezione", "2026-12-08"],
         ["lle VACANZE DI NATALE", "2026-12-24"],
         ["lla fine delle VACANZE DI NATALE :(", "2027-01-06"],
         ["lle VACANZE DI PASQUA", "2027-03-25"],
         ["lla fine delle VACANZE DI PASQUA :(", "2027-03-30"],
         ["lla Liberazione", "2027-04-25"],
         ["lla Festa del Lavoro", "2027-05-01"],
         ["lla Festa della Repubblica", "2027-06-02"],
         ["lla FINE DELLA SCUOLAAAAAA", "2027-06-05"]
      ]

      function countSchoolDays(fromDate, toDate, holidays) {
         let count = 0;

         const singleDays = new Set();

         holidays.forEach(h => {
               const date = h[1];
               singleDays.add(new Date(date).toDateString());
         });

         let d = new Date(fromDate);
         while (d <= toDate) {
               const isSunday = d.getDay() === 0;
               const isHoliday = singleDays.has(d.toDateString());

               if (!isSunday && !isHoliday) count++;
               d.setDate(d.getDate() + 1);
         }
         return count;
      }

      const daysToSufferThrough = countSchoolDays(today, endDate, holidays);

      let nextHoliday = null;
      let daysToHoliday = null;

      for (let i = 0; i < holidays.length; i++) {
         const name = holidays[i][0];
         const date = new Date(holidays[i][1]);
         const diffDays = Math.ceil((date - today) / (1000*60*60*24));

         if (diffDays > 0) {
               nextHoliday = name;
               daysToHoliday = countSchoolDays(today, date, holidays);
               break;
         }
      }

      const infoDiv = document.getElementById("info");

      let holidayText = "";
      if (nextHoliday) {
         if (daysToHoliday == 1) holidayText = `<p><b>Manca </b> ${daysToHoliday} <b> giorno </b><br> a${nextHoliday}</p>`;
         else holidayText = `<p><b>Mancano </b> ${daysToHoliday} <b> giorni </b><br> a${nextHoliday}</p>`;
      } else {
         holidayText = `<p>E' estate!!</p>`;
      }

      infoDiv.innerHTML = `
      <p><b>Giorni passati:</b> ${daysPassed}</p>
      <p><b>Giorni da sopportare:</b> ${daysToSufferThrough}</p>
      ${holidayText}
      `;
      //<p><b>Totale giorni:</b> ${totalDays}</p>

      percentToShow = ((daysPassed / totalDays)*100).toFixed(1);
   }

   // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - tooltip that follows the cursor

   /* 
      I DID NOT CREATE THIS CODE!!!!! 
      you can find the original tutorial where i copied this part of the code here:
      https://codingartistweb.com/2022/01/div-follow-mouse-cursor-html-css-javascript/
   */

   let myDiv = document.getElementById("percentRemaining");
   if (myDiv) {
      //Detect touch device
      function isTouchDevice() {
         try {
               //We try to create TouchEvent. It would fail for desktops and throw error
               document.createEvent("TouchEvent");
               return true;
         } catch (e) {
               return false;
         }
      }
      const move = (e) => {
      //Try, catch to avoid any errors for touch screens (Error thrown when user doesn't move his finger)
      try {
         //PageX and PageY return the position of client's cursor from top left of screen
         var x = !isTouchDevice() ? e.pageX : e.touches[0].pageX;
         var y = !isTouchDevice() ? e.pageY : e.touches[0].pageY;
      } catch (e) {}
      //set left and top of div based on mouse position
      myDiv.style.left = x - 25 + "px";
      myDiv.style.top = y - 50 + "px";
      };
      //For mouse
      document.addEventListener("mousemove", (e) => {
      move(e);
      });
      //For touch
      document.addEventListener("touchmove", (e) => {
      move(e);
      });
      
      // from this point on, resumes my actual work :)
   
      document.getElementById("percentRemaining").innerHTML = `${percentToShow}%`;
   }

   // - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - verifiche

   const popupOverlay  = document.getElementById("popup-overlay");
   const newTestButton = document.getElementById("newTestButton");
   const removeOldTestsButton = document.getElementById("removeOldTestsButton");
   const cancelTest    = document.getElementById("cancelTest");
   const testList      = document.getElementById("testList");
   const addTestForm   = document.getElementById("add-test-form");

   let tests = [];
   
   function orderTestsByDate() {
      tests.sort((a, b) => a.date.localeCompare(b.date));
   }

   if (removeOldTestsButton) removeOldTestsButton.addEventListener("click", () => {
      const today = toLocalISODate();
      
      tests = tests.filter(test => test.date >= today);

      saveSettings({ tests: JSON.stringify(tests) });
      reloadList();
   });

   function reloadList() {
      if (testList) testList.innerHTML = ``;

      tests.forEach((t, index) => {
         const type = t.oral ? "un'interrogazione" : "una verifica";
         const div = document.createElement("div");
         div.className = "test-item";

         const info = document.createElement("span");
         info.textContent = `Il ${t.date} hai ${type} di ${t.subject}`;

         const deleteBtn = document.createElement("button");
         deleteBtn.className = "delete-test-button";
         deleteBtn.setAttribute("aria-label", "Elimina verifica")
         
         const icon = document.createElement("i");
         icon.className = "material-icons";
         icon.textContent = "delete";
         icon.setAttribute("aria-hidden", "true");
         deleteBtn.appendChild(icon);

         deleteBtn.addEventListener("click", () => {
               tests.splice(index, 1);
               saveSettings({ tests: JSON.stringify(tests) });
               reloadList();
         });

         div.appendChild(deleteBtn);
         div.appendChild(info);
         testList.appendChild(div);
      });
   }

   function openPopup() {
      popupOverlay.classList.remove("hidden");
   }
   function closePopup() {
      popupOverlay.classList.add("hidden");
   }

   if (newTestButton) newTestButton.addEventListener("click", openPopup);
   if (cancelTest) cancelTest.addEventListener("click", closePopup);

   if (addTestForm) addTestForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const date = document.getElementById("testDate").value;
      const subject = document.getElementById("testSubject").value;
      const oral = document.getElementById("interrogazione").checked;

      if (!date && subject == "null") {
         alert("Inserisci sia la data che la materia!");
         return;
      } else if (!date) {
         alert("Inserisci la data!");
         return;
      } else if (subject == "null") {
         alert("Inserisci anche la materia!");
         return;
      }
      
      tests.push({date, subject, oral});
      orderTestsByDate();
      saveSettings({ tests: JSON.stringify(tests) });

      closePopup();

      document.getElementById("testDate").value = "";
      document.getElementById("testSubject").value = "null";
      document.getElementById("interrogazione").checked = false;
   
      reloadList();
   });

   // - - - - - - - - - - - - - - - - - - - - - - - - - - - - TIME SCHEDULE

   const scheduleOverlay   = document.getElementById("schedule-overlay");
   const scheduleBtn       = document.getElementById("newScheduleButton");
   const scheduleFormDiv   = document.getElementById("formRows");
   
   let schedule = {};
   function renderSchedule() {
      const mainTable = document.getElementById("tabellaOrarioMain");
      if (!mainTable) return;
      
      for (let id in schedule) {
         const [row, column] = id.match(/\d+/g).map(Number);
         const tableRow = mainTable.rows[row];
         if (tableRow && tableRow.cells[column])
               tableRow.cells[column].textContent = schedule[id] || "";
      }
      
      document.querySelectorAll(".schedule-select").forEach(select => {
         if (schedule[select.id] !== undefined) select.value = schedule[select.id];
      });
   }
   
   function createForm() {
      if (!scheduleFormDiv) return;
      scheduleFormDiv.innerHTML = "";

      const days  = ["lun", "mar", "mer", "gio", "ven", "sab"];
      const hours = [1, 2, 3, 4, 5, 6];
      
      hours.forEach((r) => {
         const rowDiv = document.createElement("div");
         rowDiv.className = "form-row";

         days.forEach((d, c) => {
            const select = document.createElement("select");
            select.classList.add("schedule-select");
            select.id = `subject-${r}.${c+1}`;

            ["", "Italiano", "Storia", "Inglese", "Matematica", "C. Mate", "Informatica", "Telecom", "TPSI", "Sistemi", "Motoria", "Religione"].forEach(s => {
               const opt = document.createElement("option");
               opt.value = s;
               opt.textContent = s || "---";
               select.appendChild(opt);
            });

            rowDiv.appendChild(select);
         });

         scheduleFormDiv.appendChild(rowDiv);
      });
   }

   function saveSchedule() {
      const scheduleSelects = scheduleFormDiv.querySelectorAll(".schedule-select");
      schedule = {};
      scheduleSelects.forEach(sel => schedule[sel.id] = sel.value);
      
      saveSettings({ schedule: JSON.stringify(schedule) });
      renderSchedule();
   }

   if (scheduleBtn) scheduleBtn.addEventListener("click", () => {
      scheduleOverlay.classList.remove("hidden");
      createForm();
      renderSchedule();
   });

   const saveScheduleButton = document.getElementById("saveSchedule");

   if (saveScheduleButton) saveScheduleButton.addEventListener("click", e => {
      e.preventDefault();
      saveSchedule();
      scheduleOverlay.classList.add("hidden");
   });

   document.getElementById("cancelSchedule")?.addEventListener("click", e => {
      e.preventDefault();
      scheduleOverlay.classList.add("hidden");
   });

   loadSettings()
      .then(settings => {
         tests    = JSON.parse(settings?.tests    || "[]");
         schedule = JSON.parse(settings?.schedule || "{}");
         orderTestsByDate();
         reloadList();
         renderSchedule();
      }).catch(console.error);
})