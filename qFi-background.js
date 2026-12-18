import { Preferences } from "./scripts/preferences.js";
import { getRecentMessageIds } from "./scripts/recent-messages.mjs";
import { createAssistantLifecycle } from "./html/assistant-lifecycle.mjs";
import { createAssistantValidator } from "./scripts/assistant-validation.mjs";
import { openRegistrationTab } from "./html/registration/open-tab.mjs";
import * as util from "./scripts/qi-util.mjs.js";
import {Licenser} from "./scripts/Licenser.mjs.js";
import { compareVersions } from "./scripts/mozilla-version-comparator.js";
// very nice config editor by John B:
import * as webExtensionStorageEditor from "./scripts/webExtensionStorageEditor.mjs";

// Open a popup showing local storage, with an optional filter
/*
webExtensionStorageEditor.open({
    storageArea: 'local',
    baseFilter: 'debug.',
    type: 'popup',
});
*/

const QUICKFOLDERS_APPNAME = "quickfolders@curious.be";
const RUNFILTERFROMTREE_ID = "runFiltersFolderPane";
const TOGGLE_APPLY_FILTERS_ID = "toggleApplyIncomingFilters";
const FINDFILTERS_ID = "findFiltersFolder";
const CREATEFILTERFROMMSG_ID = "createFromMailContext";
const TOGGLE_ASSIST_TOOL_ID = "toggleFilterTools";

var currentLicense;
var QF_license = {status:"unknown", type: 0}
var callbacks = [];
// Worker.FilterMode
var AssistantActive = false;
var assistantWindowId = null; // [issue 380] track assistant window for focus restore
var assistantCallerWindowId = null; // [issue 380] the window that launched the assistant
const assistantValidationContexts = new Map();
const validateAssistant = createAssistantValidator({
  inspect: request => messenger.FiltersAPI.validateAssistantDependencies(request),
  getPreference: key => Preferences.get(key),
});
const assistantLifecycle = createAssistantLifecycle({
  browser,
  resolveAssistant: (...args) => messenger.Utilities.resolveAssistant(...args),
  isDebug: () => Preferences.isDebug("assistant"),
  onWindowClosed: (windowId) => {
    for (const [id, context] of assistantValidationContexts) {
      if (context.windowId === windowId) {
        assistantValidationContexts.delete(id);
      }
    }
    if (assistantWindowId === windowId) {
      assistantWindowId = null;
    }
  },
});


function versionGreater(v1, v2) {
  return compareVersions(v1, v2) > 0;
}

const startup = Promise.withResolvers();
const changelogTabUrl = browser.runtime.getURL("popup/update.html");
const changelogLastActivatedKey = "news.changeLog.mruTime";
const changelogCooldownMs = 24 * 60 * 60 * 1000;
let changelogTabTrackingReady = false;

async function getChangelogTabs() {
  const tabs = await browser.tabs.query({});
  return tabs.filter((tab) => tab.url === changelogTabUrl);
}

async function recordChangelogTabActivation(tabId) {
  try {
    const tab = await browser.tabs.get(tabId);
    if (tab.url === changelogTabUrl) {
      await browser.storage.local.set({ [changelogLastActivatedKey]: Date.now() });
    }
  } catch (error) {
    console.warn("Could not record changelog tab activation", error);
  }
}

browser.tabs.onActivated.addListener(({ tabId }) => {
  // Ignore session-restore activation while startup cleanup decides whether the tab is stale.
  if (changelogTabTrackingReady) {
    recordChangelogTabActivation(tabId);
  }
});

async function cleanupRestoredChangelogTab() {
  const changelogTabs = await getChangelogTabs();
  const stored = await browser.storage.local.get(changelogLastActivatedKey);
  const lastActivated = Number(stored[changelogLastActivatedKey]);

  if (!changelogTabs.length) {
    await browser.storage.local.remove(changelogLastActivatedKey);
    return;
  }

  // Give an existing tab a full cooldown on first run of this behavior.
  if (!Number.isFinite(lastActivated) || lastActivated <= 0) {
    await browser.storage.local.set({ [changelogLastActivatedKey]: Date.now() });
    return;
  }

  if (Date.now() - lastActivated >= changelogCooldownMs) {
    await browser.tabs.remove(changelogTabs.map((tab) => tab.id));
    await browser.storage.local.remove(changelogLastActivatedKey);
  }
}

async function openChangelogTab() {
  const changelogTabs = await getChangelogTabs();
  if (changelogTabs.length) {
    await browser.tabs.update(changelogTabs[0].id, { active: true });
  } else {
    await browser.tabs.create({ url: changelogTabUrl, active: true });
  }
  await browser.storage.local.set({ [changelogLastActivatedKey]: Date.now() });
}

//TODO: textbox in CSS, search box??
//TODO mailWindowOverlay: was never in use??
//debugger;
messenger.runtime.onInstalled.addListener(async ({ reason, _temporary }) => {
  if (!(await prefsReady).ok) { return; }
  let isDebug = Preferences.isDebug();
  // Wait until the main startup routine has finished!
  const res = await startup.promise;
  messenger.Utilities.logDebug(
    `runtime startup / installation listeners\nResult: ${res}\n` + `onInstalled Reason: ${reason}`
  );

  if (isDebug) {
    console.log("Startup has finished");
    console.log("quickFilters - currentLicense", currentLicense);
  }

  // if (temporary) return; // skip during development
  switch (reason) {
    case "install":
      if (isDebug) {
        console.log("quickFilters onInstalled Listener - install...");
      }
      await browser.windows.create({
        url: browser.runtime.getURL("popup/installed.html"),
        type: "popup",
        width: 900,
        height: 750,
      });
      break;
    // see below
    case "update":
      {
        // note quickfilters.installedVersion is currently set in legacy code (quickFilters.checkFirstRun())
        // set a flag which will be cleared by clicking the [quickFilters assistant] button once
        setTimeout(async function () {
          let origVer = Preferences.get("installedVersion") || "0";
          const manifest = await messenger.runtime.getManifest();
          let installedVersion = manifest.version.replace(/pre.*/, "").replace(/\.$/, "");
          const isUpgrade = versionGreater(installedVersion, origVer);
          if (isDebug) {
            console.log(`quickFilters Update:  old=${origVer}  new=${installedVersion}`);
          }

          if (isUpgrade) {
            if (
              (Preferences.get("hasNews")) &&
              installedVersion.startsWith("6.8.3")
            ) {
              if (isDebug) {
                console.log("Setting news.minimal flag, as news flag was already set / ignored.");
              }
              await Preferences.set("news.minimal", true);
            }
            // only show news if major or minor version have changed:
            await Preferences.set("hasNews", true);
            // we need to move this to local Storage so that it will be removed if the Add-on is removed.
          }
          notifyWhenUIReady({ event: "updatequickFiltersLabel" });
        }, 200);
      }
      break;
    default:
      notifyWhenUIReady({ event: "updatequickFiltersLabel" });
      break;
  }
});

messenger.runtime.onStartup.addListener(async () => {
  if (!(await prefsReady).ok) { return; }
  const res = await startup.promise;
  messenger.Utilities.logDebug(
    `startup listeners, ready to call updatequickFiltersLabel\n` + `startup result: ${res}`
  );
  notifyWhenUIReady({ event: "updatequickFiltersLabel" });
});


async function addFolderPaneListener() {
  try {
    await messenger.menus.remove(FINDFILTERS_ID);
    await messenger.menus.remove(RUNFILTERFROMTREE_ID);
  } catch { ; }
  let isDebug = Preferences.isDebug();
  let menuLabel = messenger.i18n.getMessage("RunButton.label");
  if (isDebug) {
    console.log("quickFilters: addFolderPaneListener()");
  }
  let menuProps = {
    contexts: ["folder_pane"],
    onclick: async (event) => {
      if (isDebug) {
        console.log("quickFilters folderpane context menu", event);
      }
      const menuItem = { id: RUNFILTERFROMTREE_ID }; // fake menu item to pass to doCommand
      let currentTab = await messenger.mailTabs.getCurrent();

      const selectedFolders = event?.selectedFolders || null;
      // multiple folders are selected, we cannot execute
      if (selectedFolders && selectedFolders.length > 1) {
        console.log(
          "quickFilters: findFiltersForFolder - cannot execute when multiple folders are selected!"
        );
        return;
      }

      // determine clicked folder of tree:
      const selectedFolder = event?.selectedFolder || null;
      const selectedAccount = event?.selectedAccount || null;
      let URI = selectedFolder
        ? await messenger.Utilities.getFolderUri(selectedFolder.accountId, selectedFolder.path)
        : await messenger.Utilities.getFolderUri(selectedAccount.id);

      // trigger win.quickFilters.doCommand(menuItem);
      messenger.NotifyTools.notifyExperiment({
        event: "doCommand",
        detail: {
          commandItem: menuItem,
          windowId: currentTab.windowId,
          tabId: currentTab.id,
          folderURI: URI,
          selectedFolder: selectedFolder,
          selectedAccount: selectedAccount,
        },
      });
    },
    icons: {
      16: "chrome/content/skin/runFilters.svg",
    },
    enabled: true,
    id: RUNFILTERFROMTREE_ID,
    title: menuLabel,
  };
  if (isDebug) {
    console.log(
      `quickFilters adding the folder tree context menu item ${menuLabel} ...`,
      menuProps
    );
  }
  messenger.menus.create(menuProps);
  // ************************* ///
  // Find filters


  menuLabel = messenger.i18n.getMessage("findFiltersForFolder.menu");
  menuProps = {
    contexts: ["folder_pane"],
    onclick: async (event) => {
      if (isDebug) {
        console.log("quickFilters folderpane context menu", event);
      }
      const menuItem = { id: FINDFILTERS_ID }; // fake menu item to pass to doCommand
      let currentTab = await messenger.mailTabs.getCurrent();

      const selectedFolders = event?.selectedFolders || null;
      // multiple folders are selected, we cannot execute
      if (selectedFolders && selectedFolders.length > 1) {
        console.log(
          "quickFilters: findFiltersForFolder - cannot execute when multiple folders are selected!"
        );
        return;
      }

      // determine clicked folder of tree:
      const selectedFolder = event?.selectedFolder || null;
      const selectedAccount = event?.selectedAccount || null;
      let URI = selectedFolder
        ? await messenger.Utilities.getFolderUri(selectedFolder.accountId, selectedFolder.path)
        : await messenger.Utilities.getFolderUri(selectedAccount.id);

      // trigger win.quickFilters.doCommand(menuItem);
      messenger.NotifyTools.notifyExperiment({
        event: "doCommand",
        detail: {
          commandItem: menuItem,
          windowId: currentTab.windowId,
          tabId: currentTab.id,
          folderURI: URI,
          selectedFolder: selectedFolder,
          selectedAccount: selectedAccount,
        },
      });
    },
    icons: {
      16: "chrome/content/skin/findFilters.svg",
    },
    enabled: true,
    id: FINDFILTERS_ID,
    title: menuLabel,
  };
  if (isDebug) {
    console.log(
      `quickFilters adding the other folder tree context menu item ${menuLabel} ...`,
      menuProps
    );
  }
  await messenger.menus.create(menuProps);

  const toggleLabel = messenger.i18n.getMessage("foldertree.toggleApplyIncomingFilters");
  menuProps = {
    contexts: ["folder_pane"],
    onclick: async (event) => {
      const folders = event?.selectedFolders;
      if (!Array.isArray(folders) || folders.length !== 1) {
        return;
      }
      const folder = folders[0];
      if (!folder) {
        return;
      }
      // Get the full folder URI via your Utilities API helper
      const uri = await messenger.Utilities.getFolderUri(folder.accountId, folder.path);

      try {
        let currentState = await messenger.Utilities.getApplyIncomingFilters(uri);
        await messenger.Utilities.setApplyIncomingFilters(uri, !currentState);
      } catch (ex) {
        console.error("Error toggling applyIncomingFilters:", ex);
      }
    },
    id: TOGGLE_APPLY_FILTERS_ID,
    title: toggleLabel,
    type: "checkbox", // <-- essential
    // icons: {
    //   16: "chrome/content/skin/runFilters.svg",
    // },
    enabled: true,
  };
  messenger.menus.create(menuProps);
}

async function addToolMenuListener() {
  let isDebug = Preferences.isDebug();
  const menuStart = messenger.i18n.getMessage("FilterAssistant.start"),
    // eslint-disable-next-line no-unused-vars
    _menuStop = messenger.i18n.getMessage("FilterAssistant.stop"); // it's a toggle, not sure how to do this.

  if (isDebug) {
    console.log("quickFilters: addToolMenuListener()");
  }
  let menuProps = {
    contexts: ["tools_menu"],
    checked: false,
    onclick: async (event) => {
      if (isDebug) {
        console.log("quickFilters tools menu", event);
      }
      const menuItem = { id: TOGGLE_ASSIST_TOOL_ID }; // fake menu item to pass to doCommand
      let currentTab = await messenger.mailTabs.getCurrent();

      // trigger win.quickFilters.doCommand(menuItem);
      messenger.NotifyTools.notifyExperiment({
        event: "doCommand",
        detail: { commandItem: menuItem, windowId: currentTab?.windowId, tabId: currentTab?.id },
      });
    },
    icons: {
      16: "chrome/content/skin/QuickFilters.svg",
    },
    enabled: true,
    id: TOGGLE_ASSIST_TOOL_ID,
    title: menuStart,
  };
  if (isDebug) {
    console.log(`quickFilters adding the tools menu item ${menuStart} ...`, menuProps);
  }
  await messenger.menus.create(menuProps);

  // hide the item when not in a mail tab
  browser.menus.onShown.addListener(async (_info, _tab) => {
    let currentWindow = await messenger.windows.getCurrent();

    // If we're in a compose window or no mail tab, hide the item
    let shouldShow = currentWindow.type !== "messageCompose";

    browser.menus.update(TOGGLE_ASSIST_TOOL_ID, { visible: shouldShow });
    browser.menus.refresh();
  });

}


async function showSplash() {
  await openChangelogTab();
}

async function displayAssistant(data) {
  const isDebugMsg = Preferences.isDebug("assistant.msg");
  // [issue 309] open the HTML version of the assistant
  messenger.Utilities.logDebug(
    `displayAssistant()\ncontext=${data?.context}\nrequestId=${data?.requestId}`
  );
  const assistantURL = browser.runtime.getURL("html/filterAssistant.html");
  messenger.Utilities.logDebug(`assistantURL=${assistantURL}`);
  const url = new URL(assistantURL);
  messenger.Utilities.logDebug(`url=${url}`);
  url.searchParams.set("context", data?.context || "");
  // Add unique id for this request, used for async duties
  url.searchParams.set("requestId", data.requestId);

  let sourceFolder = data.sourceFolder; 
  let targetFolder = data?.targetFolder; 
  let currentTab; 

  if (
    !sourceFolder &&
    (data.context === "fromSelectedMessages" || data.context === "fromMessageContext")
  ) {
    const tabs = await messenger.mailTabs.query({ active: true, currentWindow: true });
    // possible contexts:
    // - currentMail: simulate right click on selected message
    currentTab = tabs?.length ? tabs[0] : null;

    if (currentTab?.displayedFolder) {
      sourceFolder = currentTab.displayedFolder;
    }
  }

  // possibly a BAD fallback, we really want to know where the mail came from. 
  // not where it currently is
  if (!sourceFolder && data.selectedApiMessages?.length) {
    sourceFolder = data.selectedApiMessages[0].folder;
    if (isDebugMsg) {
      console.log("displayAssistant(): using sourceFolder from selectedApiMessages[0]", sourceFolder);
    }
  }  

  let targetUri = "";
  if (targetFolder && targetFolder != sourceFolder) {
    targetUri = await messenger.Utilities.getFolderUri(targetFolder.accountId, targetFolder.path);
    const target = {
      accountId: targetFolder.accountId,
      path: targetFolder.path,
      uri: targetUri,
    };
    url.searchParams.set("targetFolder", JSON.stringify(target)); // future use.
  }  


  if (sourceFolder) {
    const uri = await messenger.Utilities.getFolderUri(sourceFolder.accountId, sourceFolder.path);
    const source = {
      accountId: sourceFolder.accountId,
      path: sourceFolder.path,
      uri: uri,
    };
    url.searchParams.set("sourceFolder", JSON.stringify(source)); // future use.
    // find any mergeable filters:
    if (data.context != "mergeList") {
      try {
        const { filterAction, filterActionExt } = data;
        const mergableFilters = await messenger.FiltersAPI.getFilters(
          uri,
          targetUri,
          Number.isNaN(filterAction) ? undefined : filterAction,
          ["string","boolean"].includes(typeof filterActionExt) ? String(filterActionExt) : undefined
        );
        if (mergableFilters?.length) {
          url.searchParams.set("matchedFilters", JSON.stringify(mergableFilters)); // encodeURIComponent()
        }
      } catch (ex) {
        console.warn(" FiltersAPI.getFilters failed, continuing without auto-merging ", ex);
      }
    }
  }


  const { selectedApiMessages } = data; // always try to retrieve this
  const { selectedFilters } = data; // only in mergeList case
  if (isDebugMsg) {
    console.log("Selected Mails from API:", selectedApiMessages);
    console.log("selectedFilters:", selectedFilters);
  }
  switch (data.context) {
    case "fromSelectedMessages":
      if (currentTab) {
        // Get selected messages in the tab
        // NOTE: getSelectedMessages() Lists the selected messages in the current folder.
        // Includes messages in collapsed threads. Does not include messages which are
        // context-clicked, but not selected. The context-clicked messages
        // are always returned by the onClicked event of the menus API

        const messageList = await messenger.mailTabs.getSelectedMessages(currentTab.id);
        // read data from returned MessagesList:
        console.log(messageList.messages); // Array of message objects`
        if (messageList.messages.length) {
          const messageIds = messageList.messages.map((msg) => msg.id);
          const jsonMessageIds = JSON.stringify(messageIds); // no need to encode - all are integers
          url.searchParams.set("messageIds", jsonMessageIds);
        }
      }
      break;
    case "fromMessageContext":
      {
        // using the API context menu
        // we cannot use info from the context menu click event
        // - because it doesn't exist anymore after returning from legacy createQuickFilterExec
        if (!selectedApiMessages) {
          console.error("displayAssistant (fromMessageContext): no selectedApiMessages  in data!");
          return;
        }
        if (!selectedApiMessages.length) {
          console.error("displayAssistant (fromMessageContext): selectedApiMessages is empty!");
          return;
        }
      }
      break;
    case "mergeList": // select one of a group of filters as target filter for merging
      url.searchParams.set("matchedFilters", JSON.stringify(selectedFilters));
      url.searchParams.set("currentCmd", "mergeList"); // make sure the button reads 'Merge'
      break;
  }
  // info.messageId is the clicked message id (should be available)
  if (selectedApiMessages && selectedApiMessages.length) {
    const messageIds = selectedApiMessages.map((msg) => msg.messageId).filter(Boolean); // nsIMsgHdr
    if (messageIds.length) {
      const jsonMessageIds = JSON.stringify(messageIds);
      url.searchParams.set("messageIds", jsonMessageIds);
      url.searchParams.set("context", "fromMessageContext");
    } else {
      console.warn("No valid messageIds found in selectedApiMessages");
    }

    // Serialize the array (JSON-encode it)
    const jsonApiMessages = JSON.stringify(selectedApiMessages); // not necessary to encodeURIComponent, next command will do it:
    // Now marshal the selectedApiMessages array
    url.searchParams.set("selectedApiMessages", jsonApiMessages);
  }
  if (data.movePreview?.messages?.length) {
    url.searchParams.set("movePreview", JSON.stringify(data.movePreview));
  }

  const validationId = crypto.randomUUID();
  const validationContext = {
    sourceUri: sourceFolder ? await messenger.Utilities.getFolderUri(sourceFolder.accountId, sourceFolder.path) : "",
    archive: data.filterActionExt === "Archive",
    mergeList: data.context === "mergeList",
    mergeFilters: (data.selectedFilters || []).map(filter => filter.filterName),
  };
  url.searchParams.set("validationId", validationId);
  url.searchParams.set("warnings", JSON.stringify(await validateAssistant(validationContext)));
  assistantValidationContexts.set(validationId, validationContext);

  let screenH = window.screen.height,
    windowHeight = screenH > 650 ? 650 : screenH;
  // [issue 380] remember which window launched the assistant (for focus-restore sanity check)
  try {
    const callerWin = await browser.windows.getLastFocused({ windowTypes: ["normal"] });
    assistantCallerWindowId = callerWin?.id ?? null;
  } catch { assistantCallerWindowId = null; }
  // restore last saved bounds if available
  const savedBounds = await assistantLifecycle.readSavedBounds();
  const createParams = {
    url: url.toString(),
    type: "popup",
    width: savedBounds?.width ?? 780,
    height: savedBounds?.height ?? windowHeight,
    allowScriptsToClose: true,
  };
  if (savedBounds) {
    createParams.left = savedBounds.left;
    createParams.top = savedBounds.top;
  }
  let win;
  try {
    win = await browser.windows.create(createParams);
    validationContext.windowId = win.id;
  } catch (error) {
    assistantValidationContexts.delete(validationId);
    throw error;
  }
  assistantLifecycle.trackWindow(win, data?.requestId);
  assistantWindowId = win?.id ?? null; // [issue 380] track assistant window for focus restore
  // [issue 380] explicitly raise the assistant to front after creation
  if (assistantWindowId) {
    browser.windows.update(assistantWindowId, { focused: true }).catch(() => {});
  }
}

async function displaySettings(data) {
  const page = data?.page;
  const mode = data?.mode; // e.g. "licenseKey" | "supportOnly"  | "newFilter"
  const baseUrl = browser.runtime.getURL("html/quickfilters-settings.html");
  const query = mode ? `?mode=${encodeURIComponent(mode)}` : "";  
  const activePage = page ? `#${page}` : "";
  const targetUrl = `${baseUrl}${query}${activePage}`;

  const tabs = await browser.tabs.query({});

  // Try to find an existing tab with the same base URL (ignoring hash)
  const tabBase = new URL(baseUrl);
  const existingTab = tabs.find((t) => {
    if (!t.url) {
      return false;
    }
    try {
      const tabUrl = new URL(t.url);
      return tabUrl.origin === tabBase.origin && tabUrl.pathname === tabBase.pathname;
    } catch {
      return false;
    }
  });

  if (existingTab) {
    const urlNeedsReload = !!data?.page || !!data?.mode;

    if (urlNeedsReload) {
      // Force reload with new hash/mode
      await browser.tabs.update(existingTab.id, { url: targetUrl, active: true });
      browser.tabs.sendMessage(existingTab.id, { msg: "refreshNavigation" });
    } else {
      // Only activate/focus the tab, no reload
      await browser.tabs.update(existingTab.id, { active: true });
    }

    await browser.windows.update(existingTab.windowId, { focused: true });
    return;
  }

  await browser.tabs.create({ url: targetUrl });
}

// create a "deferred" promise for all event listeners on the experimental side
let uiResolve;
const uiReadyPromise = new Promise((resolve) => {
  uiResolve = resolve; // save the resolver
});

async function isAddonActive(addonId) {
  try {
    return (await messenger.management.get(addonId)).enabled;
  } catch {
    return false; // An uninstalled add-on cannot be queried.
  }
}

// Wrapper that supports multiple args
async function notifyWhenUIReady(...args) {
  try {
    // Wait until st-messenger signals that all listeners are ready
    await uiReadyPromise;
    return messenger.NotifyTools.notifyExperiment(...args);

    // Defer notifyExperiment to avoid re-entrant Extension callContext collisions
    // when notifyWhenUIReady() is triggered from onNotifyBackground observer callbacks.
    /*
    return await new Promise((resolve, reject) => {
      setTimeout(() => {
        Promise.resolve(messenger.NotifyTools.notifyExperiment(...args)).then(resolve, reject);
      }, 0);
    });
    */
  } catch (err) {
    console.error("Error in notifyWhenUIReady:", err);
    throw err; // propagate to caller
  }
}

async function syncProFeatureUsageLicenseState() {
  try {
    await messenger.Utilities.updateProFeatureUsageLicenseState(currentLicense.info.status === "Valid");
  } catch (error) {
    console.error("quickFilters: could not update profile usage after license validation", error);
  }
}

async function updateLicense(key) {
  let forceSecondaryIdentity = Preferences.get("licenser.forceSecondaryIdentity"),
    isDebugLicenser = Preferences.isDebug("premium.licenser");

  // we create a new Licenser object for overwriting, this will also ensure that key_type can be changed.
  let newLicense = new Licenser(key, {
    forceSecondaryIdentity,
    debug: isDebugLicenser,
  });
  await newLicense.validate();
  // Check new license and accept if ok.
  // You may return values here, which will be send back to the caller.
  // return false;

  // Update background license.
  await Preferences.set("LicenseKey", newLicense.info.licenseKey);
  currentLicense = newLicense;
  await syncProFeatureUsageLicenseState();
  // Broadcast -without event is used for the licenser.
  notifyWhenUIReady({ licenseInfo: currentLicense.info });
  notifyWhenUIReady({ event: "updatequickFiltersLabel" });
  return true;
}

function stripEllipsis(label) {
  if (label.endsWith("…")) { return label.slice(0, -1); }
  if (label.endsWith("...")) { return label.slice(0, -3); }
  return label;
}

// [issue 373] Background-global singleton for external quickFilters command bridge.
const ExternalMessageApi = {
  _quickFoldersCapabilities: null,
  _isDebugEnabled() {
    try {
      return !!(Preferences?._ready && Preferences.isDebug("externalMsgApi"));
    } catch {
      return true;
    }
  },
  _log(...args) {
    if (this._isDebugEnabled()) {
      console.log("[ExternalMessageApi]", ...args);
    }
  },

  // ===================
  // HELPER FUNCTIONS
  _makeAssistantRequestId() {
    return `assistant_external_${Date.now()}`;
  },
  _isFolderDescriptor(folder) {
    return !!folder && typeof folder.accountId === "string" && typeof folder.path === "string";
  },
  _isApiMessageDescriptor(message) {
    return !!message && !!message.messageId && this._isFolderDescriptor(message.folder);
  },
  async _queryQuickFoldersCapabilities() {
    this._log("_queryQuickFoldersCapabilities:start");
    try {
      const result = await messenger.runtime.sendMessage(QUICKFOLDERS_APPNAME, {
        command: "listExternalCommands",
      });
      const commands = Array.isArray(result?.commands)
        ? result.commands
            .map((entry) => entry?.functionName)
            .filter((name) => typeof name === "string" && name.trim())
        : [];

      this._quickFoldersCapabilities = {
        ok: true,
        commands,
        timestamp: Date.now(),
      };
      this._log("_queryQuickFoldersCapabilities:ok", this._quickFoldersCapabilities);
      return this._quickFoldersCapabilities;
    } catch (ex) {
      this._quickFoldersCapabilities = {
        ok: false,
        commands: [],
        timestamp: Date.now(),
      };
      this._log("_queryQuickFoldersCapabilities:failed", ex?.message || ex);
      return this._quickFoldersCapabilities;
    }
  },
  async _hasQuickFoldersCommand(commandName) {
    if (!this._quickFoldersCapabilities) {
      await this._queryQuickFoldersCapabilities();
    }

    if (!this._quickFoldersCapabilities?.ok) {
      return false;
    }

    return this._quickFoldersCapabilities.commands.includes(commandName);
  },
  async sendToQuickFolders(command, payload = {}, options = {}) {
    this._log("sendToQuickFolders:start", {
      command,
      payload,
      options,
    });
    const sendCommand = async () => {
      try {
        this._log("sendToQuickFolders:sendMessage", { command, payload });
        const result = await messenger.runtime.sendMessage(QUICKFOLDERS_APPNAME, {
          command,
          ...payload,
        });

        this._log("sendToQuickFolders:sendMessage - Result", result);

        if (typeof result === "object" && result) {
          return result;
        }

        return {
          ok: true,
        };
      } catch (ex) {
        this._log("sendToQuickFolders:sendMessageError", ex?.message || ex);
        return {
          ok: false,
          unavailable: true,
          error: ex?.message || `Failed to call QuickFolders command: ${command}`,
        };
      }
    };

    const requireCapability = options?.requireCapability !== false;
    if (requireCapability) {
      let supported = await this._hasQuickFoldersCommand(command);
      this._log("sendToQuickFolders:capabilityCheck", {
        command,
        supported,
        capabilities: this._quickFoldersCapabilities,
      });
      // Capability cache may be stale or based on an early startup miss.
      // Refresh once before rejecting.
      if (!supported) {
        await this._queryQuickFoldersCapabilities();
        supported = this._quickFoldersCapabilities?.ok
          ? this._quickFoldersCapabilities.commands.includes(command)
          : false;
        this._log("sendToQuickFolders:capabilityRecheck", {
          command,
          supported,
          capabilities: this._quickFoldersCapabilities,
        });
      }

      if (!supported) {
        if (this._quickFoldersCapabilities?.ok) {
          console.warn(
            `[QuickFolders] QuickFolders does not expose external command "${command}".`,
            this._quickFoldersCapabilities.commands
          );
        }
        // Optimistic fallback: older/partial QuickFolders builds may execute
        // commands even when capability discovery is unavailable.
        const directResult = await sendCommand();
        this._log("sendToQuickFolders:directFallbackResult", directResult);
        if (directResult?.ok) {
          return directResult;
        }
        if (!this._quickFoldersCapabilities?.ok) {
          return directResult;
        }
        return {
          ok: false,
          unavailable: true,
          error: `${command} is not supported by QuickFolders`,
        };
      }
    }

    const finalResult = await sendCommand();
    this._log("sendToQuickFolders:finalResult", finalResult);
    return finalResult;
  },
  // Future protocol note:
  // current "context" is overloaded and may later be split into
  // - mode: behavioral assistant path
  // - reason: origin / trigger, e.g. QuickFolders.quickMove
  _normalizeParams(message) {
    const selectedApiMessages = Array.isArray(message.selectedApiMessages)
      ? message.selectedApiMessages.filter((entry) => this._isApiMessageDescriptor(entry))
      : [];

    return {
      context: message.context || "fromMessageContext",
      requestId: message.requestId || this._makeAssistantRequestId(),
      sourceFolder: this._isFolderDescriptor(message.sourceFolder) ? message.sourceFolder : null,
      targetFolder: this._isFolderDescriptor(message.targetFolder) ? message.targetFolder : null,
      selectedApiMessages,
      filterAction: message.filterAction,
      filterActionExt: message.filterActionExt,
      selectedFilters: Array.isArray(message.selectedFilters) ? message.selectedFilters : [],
    };
  },

  // ===================
  // EXTERNAL INTERFACE METHODS - these are called from other add-ons via messenger.runtime.sendMessage(
  // [issue 373] Validate external assistant launch requests and run the shared assistant entry path.
  async launchAssistant(message, commandName) {
    const payload = this._normalizeParams(message);
    if (!payload.selectedApiMessages.length && !payload.sourceFolder) {
      return {
        ok: false,
        error: `${commandName} requires selectedApiMessages or sourceFolder`,
      };
    }

    try {
      await displayAssistant(payload);
      return {
        ok: true,
        requestId: payload.requestId,
      };
    } catch (ex) {
      console.error(`${commandName} failed`, ex);
      return {
        ok: false,
        requestId: payload.requestId,
        error: ex.message,
      };
    }
  },

  // [issue 373] External replacement for quickFilters.Worker.createFilterAsync().
  // Current implementation routes through displayAssistant() until a full filter API is available.
  async createFilter(message) {
    return this.launchAssistant(message, "createFilter");
  },

  // [issue 373] allow reading cached preference values from external add-ons query.
  readPreference(message) {
    const key =
      typeof message?.key === "string"
        ? message.key
        : typeof message?.prefName === "string"
          ? message.prefName
          : "";

    if (!key.trim()) {
      return {
        ok: false,
        error: "getPref requires a non-empty key",
      };
    }

    const value = Preferences.get(key);
    const primitiveTypes = ["boolean", "string", "number"];
    if (value === null || primitiveTypes.includes(typeof value)) {
      return {
        ok: true,
        key,
        value,
        cached: true,
      };
    }

    return {
      ok: false,
      key,
      error: `Unsupported preference type: ${typeof value}`,
    };
  },

  // [issue 373] External command discovery for add-on handshake and transition logic.
  getCatalog() {
    return [
      {
        functionName: "isAssistantActive",
        description: "Returns whether assistant mode is currently active.",
        parameters: [],
      },
      {
        functionName: "setAssistantMode",
        description: "Sets assistant mode active state and updates assistant buttons.",
        parameters: [{ name: "active", description: "Boolean target state for assistant mode." }],
      },
      {
        functionName: "getPref",
        description: "Reads a cached quickFilters preference value by key.",
        parameters: [{ name: "key", description: "Preference key, for example assistant.ui.stayFocused." }],
      },
      {
        functionName: "createFilter",
        description:
          "Replacement for legacy quickFilters.Worker.createFilterAsync; currently routed through assistant flow.",
        parameters: [
          { name: "context", description: "The context in which the assistant is started." },
          { name: "requestId", description: "A unique identifier for the assistant request." },
          { name: "sourceFolder", description: "The source folder for the assistant." },
          { name: "targetFolder", description: "The target folder for the assistant." },
          { name: "selectedApiMessages", description: "TODO: add description" },
          { name: "filterAction", description: "TODO: add description" },
          { name: "filterActionExt", description: "TODO: add description" },
          { name: "selectedFilters", description: "TODO: add description" },
        ],
      },
      {
        functionName: "startAssistant",
        description: "Opens a new Filter assistant process based on passed mail data and context.",
        parameters: [
          { name: "context", description: "The context in which the assistant is started." },
          { name: "requestId", description: "A unique identifier for the assistant request." },
          { name: "sourceFolder", description: "The source folder for the assistant." },
          { name: "targetFolder", description: "The target folder for the assistant." },
          { name: "selectedApiMessages", description: "TODO: add description" },
          { name: "filterAction", description: "TODO: add description" },
          { name: "filterActionExt", description: "TODO: add description" },
          { name: "selectedFilters", description: "TODO: add description" },
        ],
      },
      {
        functionName: "updateQuickFoldersLicense",
        description: "Reads updated state data from QuickFolders license information.",
        parameters: [{ name: "license", description: "The license information to update." }],
      },
      {
        functionName: "injectButtonsQFNavigationBar",
        description: "inject / display quickFilters action buttons in QuickFolders navigation bar",
        parameters: [
          { name: "license", description: "Current license status information of QuickFolders" },
        ],
      },
    ];
  },
};

function registerNotifyListener() {
  messenger.NotifyTools.onNotifyBackground.addListener(async (data) => {
    const readiness = await prefsReady;
    if (!readiness.ok) { return readiness; }
    const isLog = Preferences.isDebug("notifications");

    if (isLog && data.func) {
      console.log(
        "=========================\n" +
          "BACKGROUND LISTENER received: " +
          data.func +
          "\n" +
          "========================="
      );
    }
    switch (data.func) {
      case "runRecentFilters": {
        const log = isLog
          ? (...args) => console.log("quickFilters: Filter recent mails", ...args)
          : null;
        if (!currentLicense?.isValid) {
          log?.("Skipped because the Pro license is unavailable or invalid.");
          break;
        }
        const { folderUri, browsingContextId } = data;
        const days = Preferences.get("filters.recentDays");
        const validDays =
          Number.isSafeInteger(days) && days > 0
            ? days
            : Preferences.Defaults["filters.recentDays"];
        let result = { status: "unsupported", messageCount: 0 };
        try {
          if (folderUri && browsingContextId) {
            const [tab] = await messenger.mailTabs.query({ active: true, currentWindow: true });
            const folder = tab?.displayedFolder;
            if (
              folder?.id &&
              !folder.isRoot &&
              !folder.isVirtual &&
              !folder.isUnified &&
              !folder.isTag
            ) {
              const { version } = await messenger.runtime.getBrowserInfo();
              const useSortedList = compareVersions(version, "148.0a1") >= 0;
              const now = Math.floor(Date.now() / 1000);
              log?.(
                `Checking stored received dates in the displayed folder for the last ${validDays} days (${useSortedList ? "descending date list" : "1,000-message query"}).`
              );
              const logCallback =
                log &&
                ((checked, matched, stoppedEarly) =>
                  log(`Checked ${checked} messages, ${matched} within the time window.${stoppedEarly ? " Stopping at received-date cutoff." : ""}`));
              const ids = await getRecentMessageIds(
                messenger.messages,
                folder.id,
                (ids) => messenger.Utilities.getMessageReceivedTimes(ids, folderUri),
                now - validDays * 86400,
                now,
                logCallback,
                useSortedList
              );
              if (!currentLicense?.isValid) {
                log?.("Stopped because the Pro license became unavailable or invalid.");
                break;
              }
              log?.(`Scan complete. Message IDs going to the native filter runner: ${ids.length}.`);
              result = await messenger.FiltersAPI.applyManualFiltersToMessages(
                tab.id,
                folderUri,
                browsingContextId,
                ids,
                isLog
              );
            } else {
              log?.("Skipped because the active mail tab has no supported folder.");
            }
          } else {
            log?.("Skipped because the menu command did not identify a source folder and tab.");
          }
        } catch (error) {
          console.error("quickFilters: Filter recent mails", error);
          result.status = "failed";
        }
        const { status, messageCount } = result;
        log?.(`Result: ${status}. Messages passed to Thunderbird: ${messageCount}.`);
        if (status === "started" && !Preferences.getBool("notifications.runFilter")) {
          log?.("Skipped the notification because notifications.runFilter is disabled.");
          break;
        }

        let key = status;
        let substitutions;
        if (status === "started") {
          key = messageCount === 1 ? "startedOne" : "started";
          substitutions = key === "started" ? [String(messageCount)] : undefined;
        } else if (status === "empty") {
          key = validDays === 1 ? "emptyOneDay" : "empty";
          substitutions = key === "empty" ? [String(validDays)] : undefined;
        }
        try {
          await util.slideAlert(
            "quickFilters",
            messenger.i18n.getMessage(`filterRecent.${key}`, substitutions)
          );
          log?.("Thunderbird accepted the notification request.");
        } catch (error) {
          console.error("quickFilters: Filter recent mails could not show the notification", error);
        }
        break;
      }
      case "captureMovePreview": {
        // [issue 407] Capture API metadata before the legacy wrapper moves the
        // messages: source-folder IDs may return empty headers after the move.
        // This bridge can go away when the worker moves to the background.
        const operationId = `move_${crypto.randomUUID()}`;
        const tabs = await messenger.mailTabs.query({ active: true, currentWindow: true });
        if (tabs.length !== 1) {
          return null;
        }
        let page = await messenger.mailTabs.getSelectedMessages(tabs[0].id);
        const messages = [...page.messages];
        while (page.id) {
          page = await messenger.messages.continueList(page.id);
          messages.push(...page.messages);
        }
        const normalizeId = (id) => (id || "").replace(/^<|>$/g, "");
        const expected = (data.headerIds || []).map(normalizeId);
        const remaining = [...messages];
        const ordered = expected.map((id) => {
          const index = id
            ? remaining.findIndex((message) => normalizeId(message.headerMessageId) === id)
            : -1;
          return index < 0 ? null : remaining.splice(index, 1)[0];
        });
        if (expected.length !== messages.length || ordered.some((message) => !message)) {
          console.warn(
            "Move preview capture: selected messages do not match the move selection",
            operationId
          );
          return null;
        }
        if (Preferences.isDebug("assistant.msg")) {
          console.log(
            `Move preview captured: operation=${operationId}, tab=${tabs[0].id}, count=${ordered.length}, time=${Date.now()}`
          );
        }
        return {
          operationId,
          tabId: tabs[0].id,
          messages: ordered.map((message) => ({
            messageId: message.id,
            folder: message.folder,
            author: message.author,
            recipients: message.recipients,
            subject: message.subject,
            date: message.date,
            size: message.size,
            flagged: message.flagged === true,
          })),
        };
      }
      case "UIListenersReady":
        // makes sure all event listeners in st-messenger.js are set up and ready to receive
        uiResolve(); // resolve the promise
        break;
      case "slideAlert":
        util.slideAlert(data?.title, data.text, data?.icon); // title, text, [icon]
        break;

      case "splashScreen":
        return showSplash();

      case "testInstalledWelcome":
        return browser.windows.create({
          url: browser.runtime.getURL("popup/installed.html"),
          type: "popup",
          width: 900,
          height: 750,
        });

      case "test-changelog-time":
        return browser.windows.create({
          url: browser.runtime.getURL("popup/test-changelog-time.html"),
          type: "popup",
          width: 560,
          height: 260,
          allowScriptsToClose: true,
        });

      case "getLicenseInfo":
        return currentLicense.info;

      case "getPlatformInfo":
        return messenger.runtime.getPlatformInfo();

      case "getBrowserInfo":
        return messenger.runtime.getBrowserInfo();

      case "getAddonInfo":
        return messenger.management.getSelf();

      case "getAssistantMode": // is assistant active or not?
        return AssistantActive; // replaced worker.FilterMode, it's stored here and updated through Util

      case "getQuickFolderslicense":
        if (QF_license.status == "unknown") {
          try {
            let result = await messenger.runtime.sendMessage(QUICKFOLDERS_APPNAME, {
              command: "queryQuickFoldersLicense",
            });
            if (result && typeof result !== "undefined") {
              QF_license = result;
            }
          } catch {
            QF_license = { status: "unknown", type: 0 };
          }
        }
        return QF_license;

      case "setAssistantMode": // toggle "FilterMode"
        {
          const active = !!data.active;
          if (AssistantActive === active) {
            break;
          }
          AssistantActive = active;
        }
        notifyWhenUIReady({
          event: "setAssistantMode",
          detail: { active: AssistantActive },
        });
        break;

      // future use - update all toolbar buttons for assistant state
      case "updateToolbars":
        notifyWhenUIReady({ event: "updateToolbars" });
        break;

      case "setAssistantButton":
        notifyWhenUIReady({
          event: "setAssistantButton",
          detail: { active: data.active },
        });
        break;

      case "setQuickFoldersAssistantMode":
        return await ExternalMessageApi.sendToQuickFolders(
          "setAssistantMode",
          { active: !!data.active },
          { requireCapability: true }
        );

      case "setQuickFoldersCurrentFolderFilterActive":
        return await ExternalMessageApi.sendToQuickFolders(
          "setCurrentFolderFilterButton",
          { active: !!data.active },
          { requireCapability: true }
        );

      case "setupListToolbar":
        notifyWhenUIReady({ event: "setupListToolbar" });
        break;

      case "toggleCurrentFolderButtons": // legacy settings
        notifyWhenUIReady({ event: "toggleCurrentFolderButtons" });
        break;

      case "updatequickFiltersLabel":
        notifyWhenUIReady({ event: "updatequickFiltersLabel" });
        break;

      // refresh license info (at midnight) and update label afterwards.
      case "updateLicenseTimer":
        await currentLicense.updateLicenseDates();
        await syncProFeatureUsageLicenseState();

        notifyWhenUIReady({ licenseInfo: currentLicense.info });
        notifyWhenUIReady({ event: "updatequickFiltersLabel" });
        break;

      case "updateLicense":
        return await updateLicense(data.key);

      case "setActionTip":
        // https://webextension-api.thunderbird.net/en/stable/browserAction.html#settitle-details
        messenger.browserAction.setTitle({ title: data.text });
        break;

      case "setActionLabel":
        // https://webextension-api.thunderbird.net/en/stable/browserAction.html#setlabel-details
        messenger.browserAction.setLabel({ label: data.text });
        break;

      case "addFolderPaneListener":
        addFolderPaneListener();
        break;

      case "addToolMenuListener":
        addToolMenuListener();
        break;

      case "addKeyListener":
        notifyWhenUIReady({ event: "addKeyListener" });
        break;

      case "openLinkInTab":
        // https://webextension-api.thunderbird.net/en/stable/tabs.html#query-queryinfo
        {
          let baseURI = data.baseURI || data.URL;
          let found = await browser.tabs.query({ url: baseURI });
          if (found.length) {
            let tab = found[0]; // first result
            await browser.tabs.update(tab.id, { active: true, url: data.URL });
            return;
          }
          browser.tabs.create({ active: true, url: data.URL });
        }
        break;

      case "openBrowserLink": {
        messenger.windows.openDefaultBrowser(data.url);
        return;
      }

      case "quickFiltersAssistant": {
        // For context="mergeList", selectedFilters contains same-account candidates:
        // { filterName, index, accountId }. accountId must be a non-empty string:
        // account key, server key, or server URI (not necessarily an MX account ID).
        // displayAssistant passes these unchanged as the matchedFilters URL parameter;
        // Assistant.initMatchedFilters stores them in mergeCandidates. The action
        // preview sends the selected accountId/filterName to FiltersAPI.getFilterActionText,
        // whose action-summary.js resolver interprets all three identifier forms.
        // The assistant also returns the selected candidate as params.mergeFilter;
        // the toolbar merge caller locates its native filter by index/name.
        try {
          await displayAssistant(data);
        } catch (ex) {
          console.error("displayAssistant failed!", ex);
          if (data?.requestId) {
            if (data.requestId.startsWith("assistant_")) {
              await messenger.Utilities.resolveAssistant(data.requestId, "error", {
                answer: null,
                selectedMergedFilterIndex: -1,
                mergeFilter: null,
                error: ex.message,
              });
            }
          }
        }
        break;
      }

      case "openRegistrationTab":
        return openRegistrationTab(messenger, { feature: data.feature });

      case "quickFiltersSettings":
        displaySettings(data);
        break;

      /*
       * Developer-only diagnostics entry point for quick one-off Utilities API checks.
       * Originally added to test nsIMsgHeader => API message identifier conversion.
       * Triggered through NotifyTools background messages (data.func), not onMessageExternal.
       * This is intentionally isolated from the public external command surface.
       */
      case "API-test-Utilities":
        console.log("quickFilters - API-test-Utilities");
        try {
          messenger.Utilities.logDebug("logDebug from Utilities API");
          console.log("getUserName: ", await messenger.Utilities.getUserName());
          const currentTabs = await messenger.mailTabs.query({ active: true, currentWindow: true });
          const tab = currentTabs.length ? currentTabs[0] : null;
          console.log(
            "getFolderUri(selected): ",
            tab
              ? await messenger.Utilities.getFolderUri(
                  tab.displayedFolder.accountId,
                  tab.displayedFolder.path
                )
              : "none"
          );
        } catch (ex) {
          console.error("Error in Utilities", ex);
        }
        break;
      case "API-test-FilterAPI":
        console.log("quickFilters - API-test-FilterAPI");
        try {
          let FL = await messenger.FiltersAPI.getFilters("local");
          console.log("Local filters:", FL);
        } catch (ex) {
          console.error("Error in FilterAPI", ex);
        }

        break;
      case "updateCurrentFolderBar": {
        // updateCurrentFolderButtons
        const tabId = data?.tabId ?? null;
        if (tabId !== null) {
          try {
            const tab = await messenger.tabs.get(tabId);
            if (tab.type !== "mail") {
              break; // quickFilters buttons are only injected in 3pane tabs
            }
          } catch {
            /* tab may no longer exist, proceed */
          }
        }
        notifyWhenUIReady({
          event: "updateCurrentFolderBar",
          detail: { tabId },
        });
        break;
      }

      case "test-storage-editor":
        webExtensionStorageEditor.open({
          storageArea: "local",
          baseFilter: "settings.",
          type: "popup",
          showTopLevelKey: false,
        });
        break;
    }
  });  
}

async function main() {
  const readiness = await prefsReady;
  if (!readiness.ok) {
    startup.resolve(readiness);
    await messenger.notifications.create("quickfilters-storage-failure", {
      type: "basic", title: "quickFilters could not load its settings",
      message: "Restart Thunderbird. If this persists, open Error Console and report the quickFilters and IndexedDB/quota errors. On Thunderbird 154+ enable [Browser] and [Content].",
      iconUrl: "/chrome/content/skin/QuickFilters_32.svg",
    });
    return;
  }
  // load defaults => OBSOLETE once migration is complete.
  messenger.WindowListener.registerDefaultPrefs("chrome/content/scripts/quickFilter-prefs.js");

  let key = Preferences.get("LicenseKey"),
    forceSecondaryIdentity = Preferences.get("licenser.forceSecondaryIdentity"),
    isDebug = Preferences.isDebug(),
    isDebugLicenser = Preferences.get("debug.premium.licenser");

  currentLicense = new Licenser(key, { forceSecondaryIdentity, debug: isDebugLicenser });
  try {
    await messenger.Utilities.initializeProFeatureUsage();
  } catch (error) {
    console.error("quickFilters: could not initialize profile usage counters", error);
  }
  await currentLicense.validate();
  await syncProFeatureUsageLicenseState();

  // All important stuff has been done.
  // resolve all promises on the stack
  if (isDebug) {
    console.log("Finished setting up license startup code");
  }
  callbacks.forEach((callback) => callback());
  // unblock code that depends on licenser
  startup.resolve("unblock startup for quickFilters in main()");
  if (isDebug) {
    console.log("Startup resolved");
  }


  const messageHandlers = {
    getProFeatureUsage: (data) => messenger.Utilities.getProFeatureUsage(data.feature),
    openRegistrationTab: (data) => openRegistrationTab(messenger, { feature: data.feature }),
    getLicenseInfo: () => {
      return currentLicense.info;
    },
    getFilters: async (data, _sender) => {
      const { sourceUri, targetUri, filterAction, filterActionExt } = data;
      let filters = await messenger.FiltersAPI.getFilters(
        sourceUri,
        targetUri || "",
        Number.isNaN(filterAction) ? undefined : filterAction,
        ["string", "boolean"].includes(typeof filterActionExt) ? String(filterActionExt) : undefined
      );
      return filters;
    },
    validateAssistant: (data) => validateAssistant(assistantValidationContexts.get(data.validationId), data.selection),
    assistantResult: async (data, sender) => {
      if (data.result !== "cancelled") {
        const warnings = await validateAssistant(assistantValidationContexts.get(data.validationId), data.params);
        if (warnings.some(warning => warning.blocking)) {
          return { accepted: false, warnings };
        }
      }
      await assistantLifecycle.handleResult(data, sender);
      return { accepted: true };
    },
    focusAssistant: async (_data, _sender) => {
      // [issue 380] only steal focus back if the currently focused window is the known caller
      // (avoids hijacking a composer or other window the user intentionally opened)
      if (!assistantWindowId)  {
        return;
      }
      try {
        const focused = await browser.windows.getLastFocused();
        if (focused?.id === assistantCallerWindowId) {
          browser.windows.update(assistantWindowId, { focused: true }).catch(() => {});
        }
      } catch { /* ignore */ }
    },
    resizeAssistant: async (data, sender) => {
      if (sender.tab) {
        let newHeight = data.height;
        const maxHeight = window.screen.availHeight; // or window.screen.height for full screen height

        if (newHeight > maxHeight) {
          newHeight = maxHeight;
          console.warn(
            `resizeAssistant: requested height ${data.height} exceeds screen height, capped to ${maxHeight}`
          );
        }

        const windowId = sender.tab.windowId;
        browser.windows.update(windowId, { height: newHeight });
      }
    },
    splashScreen: (_data, _sender) => {
      return showSplash();
    },
    showAboutConfig: (data, _sender) => {
      messenger.Utilities.showAboutConfig(data.filter); // , data.editable || false
    },
    setupListToolbar: (_data, _sender) => {
      notifyWhenUIReady({ event: "setupListToolbar" });
    },
    updateLicense: async (data, _sender) => {
      return await updateLicense(data.key);
    },
    slideAlert: (data, _sender) => {
      util.slideAlert(data?.title, data.text, data?.icon);
    },
    updateCurrentFolderButtons: (_data, _sender) => {
      notifyWhenUIReady({ event: "toggleCurrentFolderButtons" });
    },
    updatequickFiltersLabel: (_data, _sender) => {
      notifyWhenUIReady({ event: "updatequickFiltersLabel" });
    },
    openStorageEditor: (data, _sender) => {
      webExtensionStorageEditor.open({
        storageArea: "local",
        baseFilter: data.filter,
        type: "popup",
        showTopLevelKey: false,
      });
    },
  };

  // listeners for splash pages, new settings dialog
  messenger.runtime.onMessage.addListener((data, sender) => {
    if (!data.command || !Object.hasOwn(messageHandlers, data.command)) {
      // listener not active for this command, let other listeners handle it
      return false;
    }
    // we need to return a Promise for async handlers, otherwise the response will be lost.
    return Promise.resolve(messageHandlers[data.command](data, sender));
  });

  messenger.commands.update({
    name: "create-filter-from-message",
    description: stripEllipsis(messenger.i18n.getMessage("FromMessage.label")),
  });

  browser.commands.onCommand.addListener(async (command) => {
    let legalCommands = ["create-filter-from-message"];
    if (!legalCommands.includes(command)) {
      return;
    }

    const tabs = await browser.tabs.query({ active: true, currentWindow: true });
    const mailTab = tabs.find((t) => t.type === "mail");
    if (!mailTab) {
      console.warn("No active mail tab found!");
      // we should add an alert.
      return;
    }
    switch (command) {
      case "create-filter-from-message": {
        const menuItem = { id: CREATEFILTERFROMMSG_ID }; // fake menu item to pass to doCommand
        const selectedMails = await browser.mailTabs.getSelectedMessages(mailTab.id);
        if (!selectedMails?.length) {
          console.warn("No selected messages found for create-filter-from-message command!");
          messenger.notifications.create({
            type: "basic",
            title: "quickFilters",
            message: messenger.i18n.getMessage("createFromMail.selectWarning"),
          });
        }
        const detail = {
          commandItem: menuItem,
          tabId: mailTab.id,
          windowId: mailTab.windowId,
          messages: selectedMails,
        };
        // trigger win.quickFilters.doCommand(menuItem);
        detail.context = "fromMessageContext";
        messenger.NotifyTools.notifyExperiment({
          event: "doCommand",
          detail: detail,
        });
        break;
      }
    }
  });

  messenger.runtime.onMessageExternal.addListener((message, _sender) => {
    switch (message?.command) {
      case "isAssistantActive":
        return Promise.resolve({
          ok: true,
          active: !!AssistantActive,
        });

      case "setAssistantMode": {
        const active = message?.active;
        if (typeof active !== "boolean") {
          return Promise.resolve({
            ok: false,
            error: "setAssistantMode requires boolean active",
          });
        }

        if (AssistantActive === active) {
          return Promise.resolve({
            ok: true,
            active: AssistantActive,
            unchanged: true,
          });
        }

        AssistantActive = active;
        notifyWhenUIReady({
          event: "setAssistantMode",
          detail: { active: AssistantActive },
        });
        notifyWhenUIReady({
          event: "setAssistantButton",
          detail: { active: AssistantActive },
        });
        return Promise.resolve({
          ok: true,
          active: AssistantActive,
        });
      }

      // [issue 373] allows reading cached preference values from external add-ons
      case "getPref":
        // replaces direct access to quickFilters legacy prefs from QuickFolders:
        // uses cache for speed. can also be used to retrieve current debug settings
        return Promise.resolve(ExternalMessageApi.readPreference(message));

      // [issue 373] External command discovery for add-on handshake and transition logic.
      case "listExternalCommands": {
        const commands = ExternalMessageApi.getCatalog();
        const functionName =
          typeof message.functionName === "string" && message.functionName.trim()
            ? message.functionName.trim()
            : null;

        if (functionName) {
          const command = commands.find((entry) => entry.functionName === functionName) || null;
          return Promise.resolve({
            ok: true,
            functionName,
            exists: !!command,
            command,
          });
        }

        return Promise.resolve({
          ok: true,
          commands,
        });
      }

      // [issue 373] replacement for legacy quickFilters.Worker.createFilterAsync()
      case "createFilter":
        return ExternalMessageApi.createFilter(message);

      // [issue 373] External command entry point for assistant startup.
      case "startAssistant":
        return ExternalMessageApi.launchAssistant(message, "startAssistant");

      case "updateQuickFoldersLicense": // fall-through
      case "injectButtonsQFNavigationBar":
        return (async () => {
          // call the code for injecting the toolbar buttons that integrate with QF current folder bar
          // this is called from onLoad in qFi-messenger.js
          QF_license = message.license; // restrict buttons - we need either (any) QF license or a quickFilters Pro.
          if (isDebug) {
            await util.logHighlight(
              "received external message 'injectButtonsQFNavigationBar'",
              "yellow",
              "rgb(0, 128, 50)",
              message,
              QF_license
            );
          }
          if (message.command == "injectButtonsQFNavigationBar") {
            if (!(await isAddonActive(QUICKFOLDERS_APPNAME))) {
              return { ok: false, skipped: "QuickFolders is not active",
                initializedTabs: 0, integratedTabs: 0 };
            }
            await uiReadyPromise;
            await messenger.WindowListener.ensureRegisteredWindows("about:3pane");
            return messenger.Utilities.ensureQuickFoldersButtons();
          }
        })();
    }
  });

  messenger.WindowListener.registerChromeUrl([["content", "quickfilters", "chrome/content/"]]);

  //attention: each target window (like messenger.xul) can appear only once
  // this is different from chrome.manifest
  // xhtml for Tb78
  messenger.WindowListener.registerWindow(
    "chrome://messenger/content/messenger.xhtml",
    "chrome/content/scripts/qFi-messenger.js"
  );
  messenger.WindowListener.registerWindow(
    "chrome://messenger/content/customizeToolbar.xhtml",
    "chrome/content/scripts/qFi-customizetoolbar.js"
  );
  messenger.WindowListener.registerWindow(
    "chrome://messenger/content/FilterEditor.xhtml",
    "chrome/content/scripts/qFi-filterEditor.js"
  );
  messenger.WindowListener.registerWindow(
    "chrome://messenger/content/FilterListDialog.xhtml",
    "chrome/content/scripts/qFi-filterlist.js"
  );

  // styling for QuickFolders navigation bar - lives in 3pane!
  messenger.WindowListener.registerWindow("about:3pane", "chrome/content/scripts/qFi-3pane.js");
  // might be obsolete - but it might also style the main button in single message window?
  messenger.WindowListener.registerWindow("about:message", "chrome/content/scripts/qFi-message.js");

  // how to add a click event
  // browser.actionButton.onClicked.addListener(() => { …. });

  /*
   * Start listening for opened windows. Whenever a window is opened, the registered
   * JS file is loaded. To prevent namespace collisions, the files are loaded into
   * an object inside the global window. The name of that object can be specified via
   * the parameter of startListening(). This object also contains an extension member.
   */
  messenger.WindowListener.startListening();

  // let browserInfo = await messenger.runtime.getBrowserInfo();

  // [issue 125] Exchange account validation
  messenger.accounts.onCreated.addListener(async (id, account) => {
    if (currentLicense.info.status == "MailNotConfigured") {
      // redo license validation!
      if (isDebugLicenser) {
        console.log("Account added, redoing license validation", id, account);
      } // test
      currentLicense = new Licenser(key, { forceSecondaryIdentity, debug: isDebugLicenser });
      await currentLicense.validate();
      await syncProFeatureUsageLicenseState();
      if (currentLicense.info.status != "MailNotConfigured") {
        if (isDebugLicenser) {
          console.log(
            "notify experiment code of new license status: " + currentLicense.info.status
          );
        }
        notifyWhenUIReady({ licenseInfo: currentLicense.info });
      }
      if (isDebugLicenser) {
        console.log("quickFilters license info:", currentLicense.info);
      } // test
    } else {
      if (isDebugLicenser) {
        console.log("quickFilters license state after adding account:", currentLicense.info);
      }
    }
  });

  /* Add message thread context menu item */
  let menuLabel = messenger.i18n.getMessage("FromMessage.label");
  // let menuAccel = messenger.i18n.getMessage("FromMessage.accesskey");
  let menuProps = {
    contexts: ["message_list"],
    onclick: async (info, tab) => {
      if (isDebug) {
        console.log("quickFilters message context menu", info, tab);
      }
      const menuItem = { id: CREATEFILTERFROMMSG_ID }; // fake menu item to pass to doCommand
      const detail = {
        commandItem: menuItem,
        tabId: tab.id,
        windowId: tab.windowId,
        messages: info.selectedMessages,
      };
      // trigger win.quickFilters.doCommand(menuItem);
      detail.context = "fromMessageContext";

      messenger.NotifyTools.notifyExperiment({
        event: "doCommand",
        detail: detail,
      });
    },
    icons: {
      16: "chrome/content/skin/createFilter.svg",
      24: "chrome/content/skin/createFilter.svg",
    },
    enabled: true,
    id: CREATEFILTERFROMMSG_ID,
    title: menuLabel,
  };
  if (isDebug) {
    console.log(`quickFilters adding the message context menu item ${menuLabel} ...`, menuProps);
  }
  messenger.menus.create(menuProps);

  messenger.menus.onShown.addListener(async (info) => {
    function isHide(folders) {
      if (!Array.isArray(folders) || folders.length !== 1) {
        return true;
      }
      const folder = folders[0];
      const hideFeature = new Set(["inbox", "drafts", "sent", "outbox"]);
      return (
        folder.specialUse &&
        Array.isArray(folder.specialUse) &&
        folder.specialUse.some((flag) => hideFeature.has(flag.toLowerCase()))
      );
    }

    if (!info.contexts.includes("folder_pane")) {
      return;
    }
    if (isHide(info?.selectedFolders)) {
      await messenger.menus.update(TOGGLE_APPLY_FILTERS_ID, { visible: false });
      await messenger.menus.refresh();
      return;
    }
    const folder = info?.selectedFolders?.[0];

    // Optional fallback to ensure robustness
    const account = await messenger.accounts.get(folder.accountId);
    const isImap = account.type === "imap";
    const uri = await messenger.Utilities.getFolderUri(folder.accountId, folder.path);

    // Hide the toggle item if it's not IMAP
    await messenger.menus.update(TOGGLE_APPLY_FILTERS_ID, {
      visible: isImap,
      checked: isImap ? await messenger.Utilities.getApplyIncomingFilters(uri) : false,
    });

    // Must call menus.refresh after update to show changes
    await messenger.menus.refresh();
  });

  // Unblock restored settings tabs only after background startup is complete.
  await browser.storage.session.set({ "quickfilters.sessionReady": true });
  try {
    await cleanupRestoredChangelogTab();
  } catch (error) {
    console.error("Could not clean up an expired changelog tab", error);
  } finally {
    changelogTabTrackingReady = true;
  }
} // end main()

registerNotifyListener();
messenger.runtime.onMessage.addListener((data) => {
  if (data.command === "getStorageReadiness") { return prefsReady; }
  return false;
});
const prefsReady = Preferences.init(); // pending
main().catch(error => console.error("quickFilters startup failed:", error));
