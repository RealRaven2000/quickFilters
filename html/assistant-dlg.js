"use strict";
/* 
BEGIN LICENSE BLOCK

quickFilters is released under the Creative Commons (CC BY-ND 4.0)
Attribution-NoDerivatives 4.0 International (CC BY-ND 4.0) 
For details, please refer to license.txt in the root folder of this extension

END LICENSE BLOCK 
*/

/* replaces qFilters-assistant-dlg.js */

var requestId;

// API helper
async function formatFolderPath(folder) {
  if (!folder || !folder.accountId || !folder.path) {
    return "";
  }
  try {
    // Get account info from accountId
    let accountName = folder.accountId;
    try {
      const accounts = await messenger.accounts.list();
      const account = accounts.find((acc) => acc.id === folder.accountId);
      if (account) {
        accountName = account.name || account.id;
      }
    } catch (e) {
      console.warn("Failed to get accounts:", e);
    }
    // Split path and filter empty
    const parts = folder.path.split("/").filter(Boolean);
    if (parts.length === 0) {
      return accountName;
    }

    // Get folder info for last part to get localized name
    let lastFolderName = parts[parts.length - 1];
    try {
      // Construct full folder path, assuming path is relative to account root
      // This can vary; you may need to tweak this if folder paths differ.
      const [foundFolder] = await messenger.folders.query({
        accountId: folder.accountId,
        path: folder.path,
      });
      if (foundFolder) {
        lastFolderName = foundFolder.name;
      }
    } catch {
      // fallback to path last part
    }

    // Build display path with all but last parts from the path (non-localized)
    const leadingPath = parts.slice(0, -1).join(" » ");

    return leadingPath
      ? `${accountName} » ${leadingPath} » ${lastFolderName}`
      : `${accountName} » ${lastFolderName}`;
  } catch (ex) {
    console.logException(ex);
    return "N/A";
  }
}

const quickFiltersPrefs = {
  _map: {
    selectedTemplate: "filters.currentTemplate",
    actionsTags: "actions.tags",
    actionsMoveFolder: "actions.moveFolder",
    actionsStar: "actions.star",
    actionsFlag: "actions.flag",
    actionsPriority: "actions.priority",
    showEditorAfterCreate: "showEditorAfterCreateFilter",
    showListAfterCreate: "showListAfterCreateFilter",
    runFilterAfterCreate: "runFilterAfterCreate",
  },

  async get(id) {
    const Preferences = globalThis.quickFilters._preferenceDefaults;
    const key = this._map[id] || id;
    if (!this._map[id] && !id.includes(".")) {
      throw new Error(`Unknown preference id: ${id}`);
    }

    if (id.startsWith("debug")) {
      const { debug } = await browser.storage.local.get({ debug: {} });
      if (id === "debug") {
        return debug?.debugActive ?? Preferences.DebugDefaults.debugActive;
      }
      return debug?.[id] ?? Preferences.DebugDefaults[id];
    }
    const { settings } = await browser.storage.local.get({ settings: {} });
    return settings?.[key] ?? Preferences.Defaults[key];
  },

  async set(id, value) {
    const key = this._map[id] || id;
    if (!this._map[id] && !id.includes(".")) {
      throw new Error(`Unknown preference id: ${id}`);
    }

    const { settings } = await browser.storage.local.get({ settings: {} });
    settings[key] = value;
    await browser.storage.local.set({ settings });
  },
};

function expandCollapse(element, collapseElementId) {
  try {
    let collapsed = element.getAttribute("containercollapsed");
    let colElement = document.getElementById(collapseElementId);
    if (collapsed) {
      element.removeAttribute("containercollapsed");
      colElement.classList.remove("minimized");
    } else {
      element.setAttribute("containercollapsed", "true");
      colElement.classList.add("minimized");
    }
    // deprecated!
    // window.resizeWindowToContent();
  } catch (ex) {
    console.error("expandCollapse()\nError toggling collapse state:", ex);
  }
}

function resizeWindowToContent() {
  // Helper to get total height including margins
  const getTotalHeight = (el) => {
    if (!el) {
      return 0;
    }
    const rect = el.getBoundingClientRect();
    const style = window.getComputedStyle(el);
    const marginTop = Math.ceil(parseFloat(style.marginTop) || 0);
    const marginBottom = Math.ceil(parseFloat(style.marginBottom) || 0);
    return Math.ceil(rect.height) + marginTop + marginBottom;
  };

  const activeStep = document.querySelector(".step:not(.hidden)");
  const main = document.getElementById("main");
  const header = document.getElementById("header");
  const footer = document.getElementById("assistant-buttons");

  if (!activeStep) {
    return;
  }

  // Keep the warning and template choices in view; details remain scrollable below.
  const compact = activeStep.id === "stepDetail" &&
    quickFilters.Assistant.warnings.some(warning => warning.blocking);
  const stepHeight = getTotalHeight(compact ? activeStep.querySelector(".step") : activeStep);
  const footerHeight = getTotalHeight(footer);
  const headerHeight = getTotalHeight(header);
  const warningBox = document.getElementById("assistantWarnings");
  const warningHeight = warningBox && !warningBox.hidden ? getTotalHeight(warningBox) : 0;
  const style = window.getComputedStyle(main);
  const captionHeight = window.outerHeight - window.innerHeight;
  const mainPaddingTop = parseInt(style.paddingTop, 10);
  // Add extra margin for safety
  const EXTRA_PADDING = 20;

  const desiredHeight =
    captionHeight + stepHeight + footerHeight + headerHeight + warningHeight + mainPaddingTop + EXTRA_PADDING;

  const currentHeight = captionHeight + window.innerHeight;

  // async
  quickFilters.Util.logDebugOptional(
    "assistant.ui",
    `resizeWindowToContent from current height ${currentHeight}`,
    `Height calculation = desired: ${desiredHeight}\n` +
      `captionHeight = ${captionHeight}\n` +
      `stepHeight = ${stepHeight}\n` +
      `footerHeight = ${footerHeight}\n` +
      `headerHeight = ${headerHeight}\n` +
      `padding main (top) = ${mainPaddingTop}\n` +
      `Extra Y padding = ${EXTRA_PADDING}`
  );

  messenger.runtime.sendMessage({
    command: "resizeAssistant",
    height: desiredHeight,
  });
}

quickFilters.Assistant = {
  selectedMergedFilterIndex: -1,
  mergeCandidates: [],
  currentCmd: null,
  initialised: false,
  licenseInfo: null,
  hasSentResult: false,
  passedMessages: [], // new array for data passed in  (message ids)
  blocks: {
    _map: {},

    /**
     * Attempt to block an action.
     * @param {string} action
     * @returns {boolean} true if already blocked, false if newly blocked
     */
    tryBlock(action) {
      if (this._map[action]) {
        return true; // Already blocked
      }
      this._map[action] = true;
      return false; // Newly blocked
    },

    release(action) {
      delete this._map[action];
    },

    isBlocked(action) {
      return !!this._map[action];
    },
  },
  get AssistantDeck() {
    return document.getElementById("assistantDeck");
  },

  get TemplateList() {
    return document.getElementById("qf-filter-templates");
  },

  get NextButton() {
    // return document.documentElement.getButton("extra1");
    return document.getElementById("btnNext");
  },

  get MatchedFilters() {
    return document.getElementById("filterMatches");
  },

  get currentPage() {
    return this.AssistantDeck.getAttribute("currentStep");
    // return parseInt(this.AssistantDeck.selectedIndex);
  },

  showStep: function (stepId) {
    const deck = this.AssistantDeck;
    deck.setAttribute("currentStep", stepId);
    deck.querySelectorAll(".step").forEach((section) => {
      section.classList.toggle("hidden", section.id !== stepId);
    });
  },

  getPref: async function (id) {
    const Preferences = globalThis.quickFilters._preferenceDefaults;
    if (id.startsWith("debug")) {
      const { debug } = await browser.storage.local.get({ debug: {} });
      if (id === "debug") {
        return debug?.debugActive ?? Preferences.DebugDefaults.debugActive;
      }
      return debug?.[id] ?? Preferences.DebugDefaults[id];
    }
    const { settings } = await browser.storage.local.get({ settings: {} });
    return settings?.[id] ?? Preferences.Defaults[id];
  },

  setPref: async function (id, value) {
    // pass on the promise to caller
    const { settings } = await browser.storage.local.get({ settings: {} });
    settings[id] = value;
    // [issue 383] question: will this spawn an onChange event so that the legacy caches will be updated?
    // this is important for the "filters.currentTemplate" preference
    return browser.storage.local.set({ settings });
  },

  selectTemplate: async function (element) {
    if (!element) {
      element = this.TemplateList;
    }
    const selectedOption = element.options[element.selectedIndex];
    if (selectedOption?.value) {
      await this.setPref("filters.currentTemplate", selectedOption.value);
      return false;
    } else {
      console.warn("selectTemplate() No template selected, value is empty or null.", {
        selectedOption,
        value: selectedOption?.value,
      });
    }
    return true;
  },

  validationRequest: 0,
  validationPending: true,
  warnings: [],

  renderWarnings: function (warnings) {
    const wasBlocked = this.warnings.some(warning => warning.blocking);
    this.warnings = warnings;
    const list = document.getElementById("assistantWarningList");
    list.replaceChildren();
    for (const warning of warnings) {
      const substitutions = (warning.substitutions || []).map(value =>
        value.messageKey ? messenger.i18n.getMessage(value.messageKey) : value.text || "");
      const item = document.createElement("li");
      item.textContent = messenger.i18n.getMessage(warning.messageKey, substitutions);
      if (warning.helpMessageKey) {
        item.textContent += " " + messenger.i18n.getMessage(warning.helpMessageKey);
      }
      list.appendChild(item);
    }
    document.getElementById("assistantWarnings").hidden = !warnings.length;
    this.enableCreate(!this.validationPending);
    const isBlocked = warnings.some(warning => warning.blocking);
    if (this.initialised && wasBlocked !== isBlocked) {
      if (isBlocked) {
        document.getElementById("main").scrollTop = 0;
      }
      resizeWindowToContent();
    }
  },

  validationSelection: function () {
    const isMerge = document.getElementById("chkMerge").checked;
    return {
      // Do not block reaching the template page because of a previously selected template.
      template: this.currentPage === "stepDetail" ? this.TemplateList.value || "" : "",
      mergeFilter: isMerge ? this.mergeCandidates?.[this.MatchedFilters.selectedIndex] || null : null,
    };
  },

  retryValidation: async function () {
    const panel = document.getElementById("assistantWarnings");
    const button = document.getElementById("retryAssistantValidation");
    button.disabled = true;
    panel.setAttribute("aria-busy", "true");
    try {
      await this.validateSelection(true);
    } finally {
      panel.removeAttribute("aria-busy");
      button.disabled = false;
    }
  },

  validateSelection: async function (showProgress = false) {
    const minimumDisplay = showProgress
      ? new Promise(resolve => window.setTimeout(resolve, 500))
      : null;
    const serial = ++this.validationRequest;
    const selection = this.validationSelection();
    const selectionKey = JSON.stringify(selection);
    this.validationPending = true;
    this.enableCreate(false);
    let warnings;
    try {
      warnings = await messenger.runtime.sendMessage({
        command: "validateAssistant", validationId: this.validationId, selection,
      });
      if (!Array.isArray(warnings)) {
        throw new Error("Invalid assistant validation response");
      }
    } catch (error) {
      console.error("Assistant validation failed", error);
      warnings = [{ messageKey: "assistant.warnings.validation-error", blocking: true }];
    }
    if (minimumDisplay && warnings.length) {
      await minimumDisplay;
    }
    if (serial !== this.validationRequest) {
      return false;
    }
    if (selectionKey !== JSON.stringify(this.validationSelection())) {
      return this.validateSelection();
    }
    this.validationPending = false;
    this.renderWarnings(warnings);
    return !warnings.some(warning => warning.blocking);
  },

  sendValidatedResult: async function (result, params) {
    this.hasSentResult = true;
    try {
      const response = await browser.runtime.sendMessage({
        command: "assistantResult", requestId, result, params, validationId: this.validationId,
      });
      if (response?.accepted !== true) {
        this.hasSentResult = false;
        this.renderWarnings(response?.warnings || [{ messageKey: "assistant.warnings.validation-error", blocking: true }]);
        return false;
      }
      return true;
    } catch (error) {
      this.hasSentResult = false;
      this.renderWarnings([{ messageKey: "assistant.warnings.validation-error", blocking: true }]);
      console.error("Assistant result failed", error);
      return false;
    }
  },

  next: async function () {
    if (quickFilters.Assistant.blocks.tryBlock("next")) {
      // make sure event not fired multiple times
      console.warn("quickFilters.() was called while already processing!");
      return;
    }
    try {
      if (!(await this.validateSelection()) || this.hasSentResult) {
        return;
      }
      const showEditor = await quickFilters.Assistant.getPref("showEditorAfterCreateFilter"),
        showList = await quickFilters.Assistant.getPref("showListAfterCreateFilter"),
        _currentPage = this.currentPage;

      const urlParams = new URLSearchParams(window.location.search);
      let isMerge = document.getElementById("chkMerge").checked;

      if (_currentPage == "stepMerge") {
        this.selectedMergedFilterIndex = isMerge ? this.MatchedFilters.selectedIndex : -1;
      }

      const selectedFilter = isMerge ? this.mergeCandidates[this.selectedMergedFilterIndex] : null;

      let txtNext = isMerge
        ? messenger.i18n.getMessage("assistant.mergeFilterRules", [
            selectedFilter?.filterName || "N/A",
          ])
        : messenger.i18n.getMessage("assistant.createFilter");

      if (!showEditor && !showList) {
        // relabel as [OK]
        txtNext = "OK";
      }
      this.NextButton.textContent = txtNext;

      const context = urlParams.get("context");

      switch (_currentPage) {
        case "stepMerge": // existing filters were found, lets store selected filter index or -1!
          if (context == "mergeList") {
            // return the selected filter from match list (target filter for merge)
            let resultParams = {
              answer: true,
              mergedFilterIndex: this.selectedMergedFilterIndex,
              mergeFilter: {
                index: this.MatchedFilters.selectedIndex,
                filterName: selectedFilter.filterName,
                accountId: selectedFilter.accountId || null,
              },
            };
            if (!(await this.sendValidatedResult("merge", resultParams))) {
              return;
            }
            setTimeout(function () {
              window.close();
            }, 300);
            return;
          }
          this.toggleMergePane(false);
          await this.validateSelection();
          // html version:
          resizeWindowToContent();
          break;
        case "stepDetail": // we are in template selection, either go on to create new filter or edit the selected one from first step
          {
            const templateList = document.getElementById("qf-filter-templates");
            const selectedTemplate = templateList?.value || null;
            if (!selectedTemplate) {
              console.warn("quickFilters Assistant: no template selected", {
                selectedIndex: templateList?.selectedIndex,
                value: selectedTemplate,
              });
              alert("Please select a template before proceeding.");
              return; // keep the assistant open
            }

            await quickFilters.Assistant.selectTemplate(templateList);
            let resultParams = {
              answer: true,
              template: selectedTemplate,
            };
            if (document.getElementById("chkMerge").checked) {
              this.selectedMergedFilterIndex = this.MatchedFilters.selectedIndex;
              const selectedFilter = this.mergeCandidates[this.selectedMergedFilterIndex];
              if (selectedFilter) {
                resultParams.mergeFilter = {
                  index: this.MatchedFilters.selectedIndex,
                  filterName: selectedFilter.filterName,
                  accountId: selectedFilter.accountId || null,
                };
              }
            }

            await quickFilters.Util.logDebugOptional(
              "assistant",
              "Returning selected template to background:",
              selectedTemplate
            );
            if (!(await this.sendValidatedResult("success", resultParams))) {
              return;
            }
            setTimeout(function () {
              window.close();
            });
          }
          break;
      }
      return;
    } catch (ex) {
      quickFilters.Util.logException("quickFilters.()", ex);
    } finally {
      quickFilters.Assistant.blocks.release("next");
    }
  },

  cancelTemplate: async function () {
    if (this.hasSentResult) {
      return true;
    }
    quickFilters.Assistant.initialised = false; // avoid templateSelect timer
    this.hasSentResult = true;
    // Send immediately and await acknowledgement before closing the page.
    try {
      await browser.runtime.sendMessage({
        command: "assistantResult",
        requestId,
        result: "cancelled",
        params: {
          answer: false,
          mergeFilter: null,
        },
      });
    } catch (error) {
      this.hasSentResult = false;
      console.error("quickFilters: cancellation was not acknowledged", error);
      return false;
    }
    window.close();
    return true;
  },

  toggleMergePane: function (isMerge) {
    // this.AssistantDeck.selectedIndex = isMerge ? this.MERGEPAGE : this.TEMPLATEPAGE;
    if (isMerge) {
      this.showStep("stepMerge");
    } else {
      this.showStep("stepDetail");
    }
  },

  selectMatchFromList: function (list) {
    const chkMerge = document.getElementById("chkMerge");
    const chkCreateNew = document.getElementById("chkCreateNew");
    const isItemSelected = list.selectedIndex >= 0;
    chkMerge.checked = isItemSelected;
    chkCreateNew.checked = !isItemSelected;
    this.updateMergeActionSummary();
  },

  selectMatch: function (list) {
    const isMerge = document.getElementById("chkMerge");
    const isItemSelected = list.selectedIndex >= 0;
    isMerge.checked = isItemSelected;
    this.updateMergeActionSummary();
  },

  selectMerge: function (isMerge) {
    this.MatchedFilters.selectedIndex = isMerge.checked ? 0 : -1;
    let chkNew = document.getElementById("chkCreateNew");
    chkNew.checked = !isMerge.checked;
    this.updateMergeActionSummary();
  },

  selectCreateNew: function (el) {
    let isNew = el.checked;
    this.MatchedFilters.selectedIndex = isNew ? -1 : 0;
    document.getElementById("chkMerge").checked = !isNew;
    this.updateMergeActionSummary();
  },

  mergeActionRequest: 0,
  async updateMergeActionSummary() {
    if (this.initialised) {
      this.validateSelection();
    }
    const summary = document.getElementById("mergeActionSummary");
    const active = document.getElementById("chkMerge").checked;
    summary.classList.toggle("inactive", !active);
    const candidate = this.mergeCandidates[this.MatchedFilters.selectedIndex];
    // Preserve the last selected summary when creating a new filter.
    if (!candidate) {
      return;
    }
    const request = ++this.mergeActionRequest;
    const name = document.getElementById("mergeSelectedName");
    const actions = document.getElementById("mergeSelectedActions");
    const status = document.getElementById("mergeActionStatus");
    const message = (key) => messenger.i18n.getMessage(`assistant.merge.${key}`);
    summary.hidden = false;
    name.textContent = candidate.filterName;
    actions.replaceChildren();
    status.textContent = message("actionsLoading");
    try {
      const result = await messenger.FiltersAPI.getFilterActionText({
        accountId: candidate.accountId,
        filterName: candidate.filterName,
      });
      if (request !== this.mergeActionRequest) {
        return;
      }
      name.textContent = result.filterName;
      for (const text of result.actions) {
        const item = document.createElement("li");
        item.textContent = text;
        actions.appendChild(item);
      }
      status.textContent = result.actions.length ? "" : message("actionsEmpty");
    } catch (error) {
      if (request !== this.mergeActionRequest) {
        return;
      }
      status.textContent = message("actionsUnavailable");
      console.warn("quickFilters: cannot summarize selected filter actions", error);
    }
  },

  getCurrentFilterTemplate: async function () {
    let current = await this.getPref("filters.currentTemplate");
    if (current == "undefined") {
      return null;
    }
    return current;
  },

  setNextSteps: async function () {
    const getBundleString = quickFilters.Util.getBundleString.bind(quickFilters.Assistant),
      NextButton = this.NextButton,
      showEditor = quickFilters.Assistant.getPref("showEditorAfterCreateFilter"),
      showList = quickFilters.Assistant.getPref("showListAfterCreateFilter"),
      chkAutoRun = document.getElementById("chkAutoRun");

    window.setTimeout(function () {
      let AcceptLabel = "";
      chkAutoRun.disabled = showList;
      if (!showEditor && !showList) {
        AcceptLabel = "OK";
      } else {
        AcceptLabel = getBundleString("assistant.createFilter", "Create Filter...");
      }
      NextButton.label = AcceptLabel;
    }, 150);
  },

  /* TO PASS matching filters:
    const filters = matchingFilters.map(f => ({
      accountId: f.accountId,
      filterName: f.filterName,
      enabled: f.enabled,
    }));

    const query = new URLSearchParams({
      filters: encodeURIComponent(JSON.stringify(filters))
    });

    const assistantURL = browser.runtime.getURL("html/filterAssistant.html?" + query.toString());
    browser.windows.create({
      url: assistantURL,
      type: "popup"
    });
  */

  initMatchedFilters: async function () {
    const params = new URLSearchParams(location.search);
    const filtersJson = params.get("matchedFilters");
    if (!filtersJson) {
      return 0;
    }

    let filters;
    try {
      filters = JSON.parse(filtersJson);
      if (!Array.isArray(filters)) {
        console.error("Matched filters data is not an array:", filters);
        return 0;
      }
      this.mergeCandidates = filters; // remember the list for result generation
    } catch (ex) {
      console.error("Failed to parse matched filters:", ex);
      return 0;
    }

    const matchList = this.MatchedFilters; // input element
    // reset the list
    matchList.textContent = "";
    const chkAutoRun = document.getElementById("chkAutoRun");
    chkAutoRun.disabled = await this.getPref("showListAfterCreateFilter");

    if (filters.length > 0) {
      this.toggleMergePane(true);
      for (let i = 0; i < filters.length; i++) {
        const f = filters[i];
        const option = document.createElement("option");
        option.value = i;
        option.textContent = f.filterName + (!f.enabled ? " (disabled)" : "");
        matchList.appendChild(option);
      }
    }
    return filters.length;
  },

  previewFromApi: async function (messageId) {
    try {
      await quickFilters.Util.logDebugOptional(
        "assistant.msg",
        "previewFromApi()",
        `Loading message id: ${messageId}...`
      );
      const msg = await messenger.messages.get(messageId);
      if (!msg || (!msg.author && !msg.subject && !msg.recipients?.length && !msg.date)) {
        await quickFilters.Util.logDebugOptional(
          "assistant.msg",
          `Preview lookup returned no usable metadata: request=${requestId}, apiId=${messageId}, type=${typeof messageId}`
        );
        return null;
      }
      await quickFilters.Util.logDebugOptional("assistant.msg", `Preview lookup succeeded: request=${requestId}, apiId=${messageId}, type=${typeof messageId}, time=${Date.now()}`);
      await quickFilters.Util.logDebugOptional("assistant.msg", `Preview API fields: request=${requestId}, author=${JSON.stringify(msg.author)}, recipients=${JSON.stringify(msg.recipients)}, subject=${JSON.stringify(msg.subject)}, date=${JSON.stringify(msg.date)}, size=${msg.size}, folder=${JSON.stringify(msg.folder)}`);

      // Basic metadata to be shown in preview
      return {
        author: msg.author,
        recipients: (msg.recipients || []).join(", "),
        subject: msg.subject,
        date: msg.date ? new Date(msg.date).toLocaleString() : "",
        size: msg.size, // optional: could estimate number of lines if needed
        flagged: msg.flagged === true,
        msgCount: 1,
      };
    } catch (ex) {
      console.warn(
        "previewFromApi() Failed to load message preview from API for id:",
        messageId, `type=${typeof messageId}, request=${requestId}, time=${Date.now()}`,
        ex
      );
      return null;
    }
  },

  initPreview: async function (params) {
    // TO DO: for API compatibility, we could build a MessageList (?) using messageIds
    // or simply an array of MessageHeader objects
    // https://webextension-api.thunderbird.net/en/stable/messages.html#get-messageid
    // let MessageHeader = messages.get(messageId)
    // <== this should get us most of the required data for the preview
    // lets add: params.messageIds = [id1, id2 ...]
    await quickFilters.Util.logDebugOptional("assistant.msg", "initPreview()", params);
    const preview = params?.preview;
    document.getElementById("previewStar").hidden = !preview || !!preview.error || preview.flagged !== true;
    const source = params?.source;
    const sourceLabel = document.getElementById("previewSource");
    if (sourceLabel) {
      sourceLabel.classList.toggle("preview-source-fallback", source === "legacy");
      sourceLabel.textContent = source === "legacy"
        ? messenger.i18n.getMessage("msg.preview.source.legacy")
        : source === "api" ? messenger.i18n.getMessage("msg.preview.source.api") : "";
    }
    if (!preview) {
      await quickFilters.Util.logDebugOptional(
        "assistant.msg",
        "initPreview() no preview data provided, exiting."
      );
      return;
    }
    if (preview.error) {
      let errorField = document.getElementById("previewError");
      errorField.textContent = preview.error;
      errorField.removeAttribute("collapsed");
      for (const content of document.querySelectorAll("#previewContent .content")) {
        content.textContent = "";
      }
      document.getElementById("previewPath").hidden = true;
      return;
    }
    const errorField = document.getElementById("previewError");
    errorField.textContent = "";
    errorField.setAttribute("collapsed", "true");
    const formatSize = (bytes) => {
      if (typeof bytes !== "number" || bytes < 0) {
        return "";
      }
      if (bytes < 1024) {
        return `${bytes} bytes`;
      }
      return `${(bytes / 1024).toFixed(1)} KB`;
    };
    const set = (id, field, format = "") => {
      try {
        const el = document.getElementById(id);
        if (el) {
          // after the label have a separate content span that wraps:
          let contentEl = el.querySelector(".content");
          if (!contentEl) {
            contentEl = document.createElement("span");
            contentEl.className = "content";
            el.appendChild(contentEl);
          }
          const val = format === "size" ? formatSize(preview[field]) : (preview[field] ?? "");
          contentEl.textContent = val;
        }
      } catch (ex) {
        console.warn(`Couldn't set preview field: id=${id} field: ${field}`, ex);
      }
    };

    set("previewFrom", "author");
    set("previewTo", "recipients");
    set("previewSubject", "subject");
    set("previewDate", "date");
    set("previewLines", "size", "size");
    await quickFilters.Util.logDebugOptional("assistant.msg", `Preview rendered fields: request=${requestId}, from=${JSON.stringify(document.querySelector("#previewFrom .content")?.textContent)}, to=${JSON.stringify(document.querySelector("#previewTo .content")?.textContent)}, subject=${JSON.stringify(document.querySelector("#previewSubject .content")?.textContent)}, date=${JSON.stringify(document.querySelector("#previewDate .content")?.textContent)}`);

    set("previewPath", "folderPath");
    document.getElementById("previewPath").hidden = !preview.folderPath;

    const caption = document.getElementById("previewCaption");
    if (caption && preview.msgCount) {
      caption.textContent = `{0} Email(s)`.replace("{0}", preview.msgCount);
    }
  },

  loadAssistant: async function () {
    const util = quickFilters.Util;
    await util.setDebugFromStorage();
    const isDebug = util.isDebug;
    if (isDebug) {
      console.trace("loadAssistant called");
    }
    if (quickFilters.Assistant.initialised) {
      if (isDebug) {
        console.log("quickFilters.Assistant already initialised, early exit...");
      }
      return;
    }
    const urlParams = new URLSearchParams(window.location.search);
    requestId = urlParams.get("requestId");
    this.validationId = urlParams.get("validationId");
    this.renderWarnings(JSON.parse(urlParams.get("warnings") || "[]"));
    document.getElementById("retryAssistantValidation").addEventListener("click", () => this.retryValidation());
    await this.loadPreferences(); // set all checkboxes
    const urlApiMessages = urlParams.get("selectedApiMessages");
    this.selectedApiMessages = urlApiMessages ? JSON.parse(urlApiMessages) : [];
    const capturedMove = urlParams.get("movePreview");
    const movePreview = capturedMove ? JSON.parse(capturedMove) : null;
    if (movePreview?.messages?.length) {
      this.selectedApiMessages = movePreview.messages;
    }
    const templateList = this.TemplateList;
    const context = urlParams.get("context");
    await util.logHighlightDebug(
      " loadAssistant() ",
      util.debugStyleImportant,
      `\nContext: ${context}` + `\nApiMessages: ${urlApiMessages}`
    );
    quickFilters.Assistant.licenseInfo = await messenger.runtime.sendMessage({
      command: "getLicenseInfo",
    });

    let hasCustomTemplates = await quickFiltersPrefs.get("templates.custom");
    if (typeof hasCustomTemplates !== "undefined") {
      util.logHighlightDebug(
        " loadAssistant() ",
        util.debugStyleImportant,
        `hasCustomTemplates ${hasCustomTemplates}`
      );
    } else {
      util.logHighlightDebug(
        " loadAssistant() ",
        util.debugStyleImportant,
        `hasCustomTemplates is undefined!`
      );
    }

    if (hasCustomTemplates) {
      // add custom template(s)
      // from local folders account
      // Uses background to call experimental API
      const filterItems = await messenger.runtime.sendMessage({
        command: "getFilters",
        sourceUri: "local",
      });
      await util.logHighlightDebug(" loadAssistant() ", util.debugStyleImportant, "getFilters", {
        filterItems,
      });

      const firstItem = templateList.firstElementChild;

      for (let i = 0; i < filterItems.length; i++) {
        let filter = filterItems[i];
        if (filter.type === "template" && filter.templateName) {
          const listItem = document.createElement("option");
          listItem.value = filter.filterName;
          listItem.textContent = filter.templateName;

          // add user assigned title
          listItem.setAttribute("data-description", filter.filterName);
          if (firstItem) {
            templateList.insertBefore(listItem, firstItem);
          } else {
            templateList.appendChild(listItem);
          }
        }
      }
    }

    document.getElementById("qf-filter-templates").addEventListener("change", (event) => {
      quickFilters.Assistant.selectTemplateItemTimer(event.target, true); // force resize.
    });

    // find any filters that match and add them to the MatchedFilters listbox
    const countMatched = await this.initMatchedFilters();
    const isMergePossible = countMatched > 0;
    this.toggleMergePane(isMergePossible);
    if (!isMergePossible) {
      this.NextButton.textContent = messenger.i18n.getMessage("assistant.createFilter");
    } else {
      await quickFilters.Util.logDebug(
        `loadAssistant: merging possible, found ${countMatched} matches`
      );
    }

    switch (context) {
      case "fromSelectedMessages":
        {
          const jsonMsg = urlParams.get("messageIds");
          if (!jsonMsg) {
            await quickFilters.Util.logHighlightDebug(
              " loadAssistant() ",
              quickFilters.Util.debugStyleImportant,
              "Missing messageIds parameter!"
            );
            break;
          }
          const messageIds = JSON.parse(jsonMsg);
          if (!Array.isArray(messageIds)) {
            throw new Error("messageIds is not an array");
          }
          await quickFilters.Util.logDebug("Messages passed to assistant:", messageIds);
          for (const id of messageIds) {
            try {
              // The method below would be your experimental API call
              // that converts an API messageId to a message object or header.
              const msg = await messenger.messages.get(id);
              // remove duplicates
              if (this.passedMessages.some((m) => m.id === msg.id)) {
                continue;
              }
              if (msg) {
                this.passedMessages.push(msg);
              }
            } catch (ex) {
              await quickFilters.Util.logDebug(`Message with ID ${id} not found or error:`, ex);
            }
          }
        }
        break;
      default:
        break;
    }
    if (context.startsWith("createFilterAsync")) {
      // from QuickFOlders: createFilterAsync (legacy)
      // drag + drop etc: createFilterAsync
    }
    switch (urlParams.get("currentCmd")) {
      case "mergeList":
        this.NextButton.textContent = messenger.i18n.getMessage("assistant.merge");
        document.getElementById("mergeSummary").innerText =
          messenger.i18n.getMessage("merge.add.summary");
        document.getElementById("mergeInstructions").innerText = messenger.i18n.getMessage(
          "assistant.mergeAddInstructions"
        );
        document.getElementById("chkMerge").innerText = messenger.i18n.getMessage(
          "assistant.merge.targetSelected"
        );
        document.getElementById("filterDescription").innerText = "";
        document.getElementById("chkCreateNew").hidden = true;
        document.getElementById("lblCreateNew").hidden = true;
        break;
      default:
        document.getElementById("mergeSummary").innerText =
          messenger.i18n.getMessage("merge.found");
        document.getElementById("mergeInstructions").innerText =
          messenger.i18n.getMessage("merge.instructions");
        document.getElementById("filterDescription").innerText =
          messenger.i18n.getMessage("merge.target.select");
        this.NextButton.label = messenger.i18n.getMessage("assistant.next");
    }
    // build a preview
    let preview;
    if (this.selectedApiMessages?.length) {
      let previewIndex = 0;
      let previewGeneration = 0;
      const messages = this.selectedApiMessages;
      const navigation = document.getElementById("previewNavigation");
      const previous = document.getElementById("previewPrevious");
      const next = document.getElementById("previewNext");
      const showPreview = async () => {
        const index = previewIndex;
        const generation = ++previewGeneration;
        const message = messages[index];
        const capturedMetadata = message.fallback || message;
        document.getElementById("previewPosition").textContent = `${index + 1} / ${messages.length}`;
        previous.disabled = index === 0;
        next.disabled = index === messages.length - 1;
        const hasCapturedMetadata = !!(
          capturedMetadata.author || capturedMetadata.subject ||
          (Array.isArray(capturedMetadata.recipients)
            ? capturedMetadata.recipients.length
            : capturedMetadata.recipients) ||
          (capturedMetadata.date && new Date(capturedMetadata.date).getTime() !== 0)
        );
        await util.logDebugOptional("assistant.msg", `Preview trying MailExtension API: request=${requestId}, apiId=${message.messageId}, type=${typeof message.messageId}, count=${messages.length}, time=${Date.now()}`);
        const [folderPath, apiPreview] = await Promise.all([
          formatFolderPath(message.folder),
          this.previewFromApi(message.messageId),
        ]);
        if (generation !== previewGeneration) {return;}
        const result = apiPreview || (hasCapturedMetadata ? {
          author: capturedMetadata.author,
          recipients: Array.isArray(capturedMetadata.recipients)
            ? capturedMetadata.recipients.join(", ")
            : capturedMetadata.recipients || "",
          subject: capturedMetadata.subject,
          date: capturedMetadata.date && new Date(capturedMetadata.date).getTime() !== 0
            ? new Date(capturedMetadata.date).toLocaleString()
            : "",
          size: capturedMetadata.size,
          flagged: capturedMetadata.flagged === true,
        } : null);
        const selectedPreview = result || { error: "Sorry we couldn't retrieve the preview. The API didn't find it." };
        if (folderPath && result) {selectedPreview.folderPath = folderPath;}
        const previewDataSource = apiPreview ? "api" : hasCapturedMetadata ? "legacy" : "api";
        await this.initPreview({ preview: selectedPreview, source: previewDataSource });
      };
      navigation.hidden = messages.length < 2;
      previous.addEventListener("click", () => { if (previewIndex > 0) { previewIndex--; void showPreview(); } });
      next.addEventListener("click", () => { if (previewIndex < messages.length - 1) { previewIndex++; void showPreview(); } });
      await showPreview();
    } else if (this.passedMessages.length) {
      // legacy messages?
      preview = this.passedMessages[0];
    }

    if (!this.selectedApiMessages?.length) {
      await this.initPreview({ preview });
    }

    templateList.value = await this.getCurrentFilterTemplate();

    let expandDescription = document.getElementById("expandDescription");
    expandDescription.addEventListener("click", (e) => {
      e.stopPropagation();
      expandCollapse(e.target, "templateDescription");
    });
    let expandPreview = document.getElementById("expandPreview");
    expandPreview.addEventListener("click", (e) => {
      e.stopPropagation();
      expandCollapse(e.target, "previewContent");
    });

    let stepOptions = document.querySelectorAll("#chkShowEditor, #chkShowList, #chkAutoRun");
    for (const step of stepOptions) {
      step.addEventListener("change", () => quickFilters.Assistant.setNextSteps());
    }

    // TO DO: templateList.ensureIndexIsVisible(templateList.selectedIndex);
    // TO DO: hide flag / star checkbox depending on application

    if (isMergePossible) {
      // 1. default select merge
      const autoSelect = await this.getPref("merge.autoSelect");
      const silentMerge = await this.getPref("merge.silent");
      await quickFilters.Util.logDebug(
        `loadAssistant: isMergePossible=true, autoSelect:${autoSelect}, silentMerge:${silentMerge}`
      );

      if (autoSelect || silentMerge) {
        let mergeBox = document.getElementById("chkMerge");
        mergeBox.checked = true;
        // this will select the first item in the list
        await quickFilters.Util.logDebug("Merge filter: Selecting merge as default");
        quickFilters.Assistant.selectMerge(mergeBox);
      }
      // 2. automatically continue on to the next screen
      if (silentMerge) {
        await quickFilters.Util.logDebug(
          "Merge filter: Skipping merge page (silent merge selected)."
        );
        setTimeout(function () {
          quickFilters.Assistant.next();
        });
      }
    }

    // TO DO: find and remove "replyto" feature!" still experimental until 2.8 release

    quickFilters.Assistant.initialised = true;
    this.selectTemplateItemTimer(templateList); // make sure Description is displayed initially.
    // resizeWindowToContent();
  },

  unloadAssistant: function () {
    // clean up any event listeners or resources? maybe not needed in this case
  },

  loadPreferences: async function () {
    const bindCheckbox = async (id, prefKey) => {
      const el = document.getElementById(id);
      if (!el) {
        quickFilters.Util.logDebug(`loadPreferences: missing element #${id}`);
        return;
      }
      el.checked = await quickFiltersPrefs.get(prefKey);
      el.addEventListener("change", (e) => {
        quickFiltersPrefs.set(prefKey, e.target.checked);
      });
    };

    const bindSelect = async (id, prefKey) => {
      const el = document.getElementById(id);
      if (!el) {
        quickFilters.Util.logDebug(`loadPreferences: missing element #${id}`);
        return;
      }
      el.value = await quickFiltersPrefs.get(prefKey);
      el.addEventListener("change", (e) => {
        quickFiltersPrefs.set(prefKey, e.target.value);
      });
    };

    // the following functions are using the map keys to bind controls to actual prefs
    // Template dropdown
    await bindSelect("qf-filter-templates", "selectedTemplate");

    // Action checkboxes
    await bindCheckbox("chkActionTags", "actionsTags");
    await bindCheckbox("chkActionStar", "actionsStar");
    await bindCheckbox("chkActionFlag", "actionsFlag");
    await bindCheckbox("chkActionPriority", "actionsPriority");
    await bindCheckbox("chkActionTargetFolder", "actionsMoveFolder");

    // Steps checkboxes
    await bindCheckbox("chkShowEditor", "showEditorAfterCreate");
    await bindCheckbox("chkShowList", "showListAfterCreate");
  },

  enableCreate: function (b) {
    if (this.NextButton) {
      this.NextButton.disabled = !b || this.validationPending || this.warnings.some(warning => warning.blocking);
    } else {
      quickFilters.Util.logToConsole(`enableCreate(${b})\nCannot access Create Filter Button!`);
    }
  },

  selectTemplateItemTimer: function (el, _isResize = false) {
    if (!quickFilters.Assistant.initialised) {
      return;
    }
    // async
    quickFilters.Util.logDebug("selectTemplateItemTimer()");
    quickFilters.Assistant.enableCreate(false);
    this.validateSelection();

    // window.setTimeout(() => { quickFilters.Assistant.selectTemplateFromList(el); }, 500);
    window.setTimeout(() => {
      quickFilters.Assistant.selectTemplateFromList(el);
    }, 50);
  },

  selectTemplateFromList: function (element) {
    if (!quickFilters.Assistant.initialised) {
      return;
    }
    if (!element) {
      element = this.TemplateList;
    }
    quickFilters.Assistant.selectTemplate(element); // set worker value and store in prefs. something bad happens on next!
    quickFilters.Assistant.enableCreate(true);
    let templateType = element.value;
    if (!templateType) {
      return;
    }
    if (templateType.startsWith("quickFilterCustomTemplate")) {
      templateType = "custom";
    }
    let descriptionId = "assistant.templates." + templateType + ".description",
      desc = document.getElementById("templateDescription");
    if (desc) {
      desc.textContent = messenger.i18n.getMessage(descriptionId);
      // window.sizeToContent();
      let rect = desc.getBoundingClientRect ? desc.getBoundingClientRect() : desc.boxObject;
      if (rect && rect.height && window.height) {
        window.height += rect.height;
      } else if (window.height) {
        // say 1 line of 20px per 50 characters
        window.height += (desc.textContent.length * 20) / 50;
      }
    }
    resizeWindowToContent();
  },

  help: function () {
    switch (this.currentPage) {
      case "stepMerge":
        quickFilters.Util.showHomePage("index.html#merge");
        break;
      case "stepDetail":
        quickFilters.Util.showHomePage("index.html#assistant");
        break;
    }
  },
};
