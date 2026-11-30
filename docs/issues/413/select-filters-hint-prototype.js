/* Standalone discussion prototype; it does not call Thunderbird APIs. */
(() => {
  "use strict";
  const accounts = [
    { id: "personal", name: "Personal", filters: 86 },
    { id: "work", name: "Work", filters: 7 },
    { id: "local", name: "Local Folders", filters: 11 },
  ];
  const checkboxes = [...document.querySelectorAll("[data-account]")];
  const hint = document.querySelector("#selection-hint");
  const link = document.querySelector("#select-filters-link");
  const summary = document.querySelector("#summary");
  const filename = document.querySelector("#filename");
  const notice = document.querySelector("#notice");
  const previewFilterList = document.querySelector("#preview-filter-list");
  const toolbarDemo = document.querySelector("#toolbar-demo");
  function update() {
    const selected = accounts.filter((account) =>
      checkboxes.find((checkbox) => checkbox.dataset.account === account.id).checked
    );
    const filters = selected.reduce((sum, account) => sum + account.filters, 0);
    summary.textContent = `${selected.length} of ${accounts.length} accounts selected · ${filters} filters`;
    const single = selected.length === 1;
    hint.hidden = !single;
    link.hidden = !single;
    filename.value = `${single ? selected[0].name : "MainProfile"} - 2026-11-30 10-57.json`;
  }
  checkboxes.forEach((checkbox) => checkbox.addEventListener("change", update));
  link.addEventListener("click", (event) => {
    event.preventDefault();
    previewFilterList.hidden = false;
    notice.textContent = "Demo: Select filters in Message Filters, then preview the toolbar reminder.";
  });
  document.querySelector("#return-to-filters").addEventListener("click", () => {
    previewFilterList.hidden = false;
    notice.textContent = "Demo: Select filters in Message Filters, then preview the toolbar reminder.";
  });
  previewFilterList.addEventListener("click", () => {
    toolbarDemo.hidden = false;
    notice.textContent = "Returned to the filter list. Hover over or focus the Backup Filters button to see the Ctrl reminder.";
    toolbarDemo.querySelector("button").focus();
  });
  document.querySelector("#save-backup").addEventListener("click", () => {
    notice.textContent = "Prototype only. No filters are read or saved.";
  });
  update();
})();
