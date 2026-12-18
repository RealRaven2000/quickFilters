import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import { getRecentMessageIds } from "../../../scripts/recent-messages.mjs";
import { compareVersions } from "../../../scripts/mozilla-version-comparator.js";

const readSource = path => readFile(new URL(`../../../${path}`, import.meta.url), "utf8");
const [experiment, utilities, background, settingsPage, defaults, preferences] = await Promise.all([
  readSource("chrome/content/api/filtersAPI/implementation.js"),
  readSource("chrome/content/api/Utilities/implementation.js"),
  readSource("qFi-background.js"),
  readSource("html/quickfilters-settings.js"),
  readSource("scripts/preference-defaults.js"),
  readSource("scripts/preferences.js"),
]);

const now = 1_800_000_000;
const day = 86400;
const uri = "mailbox://account/Inbox";
const tabId = 23;
const paneId = 57;
const manual = 16;
const virtual = 32;

function harness(version, count) {
  const folder = {
    URI: uri,
    isServer: false,
    flags: 0,
    server: { canHaveFilters: true },
  };
  const headers = Array.from({ length: count }, (_, id) => ({ id, folder }));
  const msgWindow = {};
  const listener = {};
  const pane = {
    gFolder: folder,
    top: { msgWindow },
    filterRunListener(folderArg) {
      assert.equal(folderArg, folder);
      return listener;
    },
  };
  const chromeBrowser = { contentWindow: pane, browsingContext: { id: paneId } };
  const calls = [];
  const logs = [];
  const scope = vm.createContext({
    ChromeUtils: {
      importESModule: () => ({
        ExtensionCommon: { ExtensionAPI: class {} },
        MailUtils: {},
        MailServices: { filters: { applyFilters: (...args) => calls.push(args) } },
      }),
    },
    Components: {
      interfaces: { nsMsgFilterType: { Manual: manual }, nsMsgFolderFlags: { Virtual: virtual } },
    },
    Services: {
      appinfo: { version: String(version) },
      vc: { compare: (actual, boundary) => parseInt(actual, 10) - parseInt(boundary, 10) },
      scriptloader: {
        loadSubScriptWithOptions(_path, { target }) {
          target.createAssistantValidation = () => {};
          target.createTroubleshooterAPI = () => {};
          if (target.quickFiltersPremium) {
            target.quickFiltersPremium.createUsageStore = () => {};
          }
        },
      },
    },
    IOUtils: {},
    console: { log: (...args) => logs.push(args) },
  });
  vm.runInContext(experiment, scope);
  const { FiltersAPI } = new scope.FiltersAPI().getAPI({
    extension: {
      rootURI: { resolve: path => path },
      messageManager: { get: id => headers[id] },
      tabManager: {
        get(id) {
          assert.equal(id, tabId);
          return { nativeTab: { chromeBrowser } };
        },
      },
    },
  });
  return { FiltersAPI, calls, logs, headers, folder, chromeBrowser, listener, msgWindow };
}

test("native debug output identifies only the messages handed to the filter runner", async () => {
  const h = harness(162, 3);
  h.headers[0].messageId = "recent@example.test";
  h.headers[1].messageKey = 42;
  h.headers[2].folder = { URI: "mailbox://other/Inbox" };
  const ids = [0, 1, 2, 9];
  await h.FiltersAPI.applyManualFiltersToMessages(tabId, uri, paneId, ids);
  assert.equal(h.logs.length, 0);

  await h.FiltersAPI.applyManualFiltersToMessages(tabId, uri, paneId, ids, true);
  assert.match(h.logs[0][0], /2 of 4 messages ready/);
  assert.deepEqual(Array.from(h.logs[0][1]), ["recent@example.test", "message key 42"]);
});

for (const version of [140, 153, 161, 162, 163]) {
  test(`Thunderbird ${version} applies its selection signature to the resolved message IDs`, async () => {
    const h = harness(version, 6);
    h.headers[5].folder = { URI: "mailbox://other/Inbox" };
    const result = await h.FiltersAPI.applyManualFiltersToMessages(tabId, uri, paneId,
      [2, 3, 4, 4, 5, 6]);
    assert.equal(result.status, "started");
    assert.equal(result.messageCount, 3);
    assert.equal(h.calls.length, 1);
    const [type, messages, ...rest] = h.calls[0];
    assert.equal(type, manual);
    assert.deepEqual(Array.from(messages), h.headers.slice(2, 5));
    if (version < 150) {
      assert.deepEqual(rest, [h.folder, h.msgWindow]);
    } else {
      assert.deepEqual(Array.from(rest.shift()), []);
      assert.deepEqual(rest, version < 162
        ? [h.folder, h.msgWindow] : [h.folder, true, h.listener]);
    }
  });
}

test("empty or stale selections never start filters", async () => {
  for (const ids of [[], [123]]) {
    const h = harness(162, 0);
    const result = await h.FiltersAPI.applyManualFiltersToMessages(tabId, uri, paneId, ids);
    assert.equal(result.status, "empty");
    assert.equal(result.messageCount, 0);
    assert.equal(h.calls.length, 0);
  }
});

test("unsupported folders and stale tab or folder targets never start filters", async () => {
  for (const change of [
    h => { h.folder.isServer = true; },
    h => { h.folder.flags = virtual; },
    h => { h.folder.noSelect = true; },
    h => { h.folder.server.canHaveFilters = false; },
    h => { h.folder.URI = "mailbox://another/Inbox"; },
    h => { h.chromeBrowser.browsingContext.id = paneId + 1; },
  ]) {
    const h = harness(162, 1);
    change(h);
    const result = await h.FiltersAPI.applyManualFiltersToMessages(tabId, uri, paneId, [0]);
    assert.equal(result.status, "unsupported");
    assert.equal(result.messageCount, 0);
    assert.equal(h.calls.length, 0);
  }
});

test("the background selects across pages using Thunderbird's stored received dates", async () => {
  const cutoff = now - 14 * day;
  const dates = [cutoff - 1, cutoff, now, now + 1, 0, cutoff + 1];
  const reads = [];
  const scope = vm.createContext({
    ChromeUtils: {
      importESModule: () => ({ ExtensionCommon: { ExtensionAPI: class {} } }),
    },
    Services: {
      wm: { getMostRecentWindow: () => null },
      appinfo: { processID: 1 },
      startup: { getStartupInfo: () => ({ process: 1 }) },
      scriptloader: {
        loadSubScriptWithOptions(_path, { target }) {
          target.quickFiltersPremium.createUsageStore = () => ({});
        },
      },
    },
    console: { log() {} },
  });
  vm.runInContext(utilities, scope);
  const { Utilities } = new scope.Utilities().getAPI({
    extension: {
      rootURI: { resolve: path => path },
      messageManager: {
        get(id) {
          if (id >= dates.length) {
            return null;
          }
          return {
            folder: { URI: id === 5 ? "mailbox://other/Inbox" : uri },
            getUint32Property(property) {
              assert.equal(property, "dateReceived");
              reads.push(id);
              return dates[id];
            },
          };
        },
      },
    },
  });
  const messages = {
    async query(options) {
      assert.deepEqual(options, { folderId: "inbox", messagesPerPage: 1000 });
      return { id: "page", messages: [{ id: 0 }, { id: 1 }] };
    },
    async continueList(pageId) {
      assert.equal(pageId, "page");
      return { messages: [2, 3, 4, 5, 6].map(id => ({ id })) };
    },
  };
  const readDates = ids => Utilities.getMessageReceivedTimes(ids, uri);
  const progress = [];
  assert.deepEqual(await getRecentMessageIds(messages, "inbox", readDates, cutoff, now,
    (checked, matched) => progress.push([checked, matched])), [1, 2]);
  assert.deepEqual(progress, [[2, 1], [7, 2]]);
  assert.deepEqual(reads, [0, 1, 2, 3, 4]);
  assert.deepEqual(await getRecentMessageIds(messages, "inbox", readDates, now + 2, now + day), []);
});

test("a failed header read aborts the remaining message list", async () => {
  const failure = new Error("Message unavailable");
  const aborted = [];
  const messages = {
    async query() { return { id: "page", messages: [{ id: 1 }] }; },
    async abortList(id) { aborted.push(id); },
  };
  const readDates = async () => { throw failure; };
  await assert.rejects(getRecentMessageIds(messages, "inbox", readDates, now - day, now), failure);
  assert.deepEqual(aborted, ["page"]);
});

test("the sorted list stops after a page whose last received date precedes the cutoff", async () => {
  const cutoff = now - 14 * day;
  const progress = [];
  const aborted = [];
  const messages = {
    async list(folderId, options) {
      assert.equal(folderId, "inbox");
      assert.deepEqual(options, { sortType: "date", sortOrder: "descending" });
      return { id: "sorted", messages: [{ id: 0 }, { id: 1 }] };
    },
    async continueList() { assert.fail("The old last message should stop the scan"); },
    async abortList(id) { aborted.push(id); },
  };
  const readDates = async () => [{ id: 0, received: now }, { id: 1, received: cutoff - 1 }];
  assert.deepEqual(await getRecentMessageIds(messages, "inbox", readDates, cutoff, now,
    (...args) => progress.push(args), true), [0]);
  assert.deepEqual(progress, [[2, 1, true]]);
  assert.deepEqual(aborted, ["sorted"]);
});

test("a missing, unknown or in-window last received date continues the sorted scan", async () => {
  const cutoff = now - 14 * day;
  for (const received of [undefined, 0, cutoff, now + 1]) {
    const messages = {
      async list() { return { id: "sorted", messages: [{ id: 0 }, { id: 1 }] }; },
      async continueList(id) {
        assert.equal(id, "sorted");
        return { messages: [{ id: 2 }] };
      },
      async abortList() { assert.fail("The scan must continue"); },
    };
    const readDates = async ids => ids.filter(id => id !== 1 || received !== undefined)
      .map(id => ({ id, received: id === 1 ? received : now }));
    const expected = received === cutoff ? [0, 1, 2] : [0, 2];
    assert.deepEqual(await getRecentMessageIds(messages, "inbox", readDates, cutoff, now,
      undefined, true), expected);
  }
});

test("the saved options value survives initialization and controls the actual filter run", async () => {
  const h = harness(162, 2);
  const setting = "filters.recentDays";
  const stored = { settings: { settingsVersion: 1.61, [setting]: 14 }, debug: {} };
  const storage = {
    local: {
      async get() { return structuredClone(stored); },
      async set(value) { Object.assign(stored, structuredClone(value)); },
    },
    onChanged: { addListener() {} },
  };
  let save;
  const input = {
    type: "number",
    get valueAsNumber() { return Number(this.value); },
    getAttribute: () => setting,
    reportValidity() { return this.valueAsNumber > 0 && Number.isInteger(this.valueAsNumber); },
    addEventListener(event, listener) {
      assert.equal(event, "change");
      save = listener;
    },
  };
  const options = vm.createContext({
    browser: { storage },
    document: { querySelectorAll: selector => selector.startsWith("input[type=text]") ? [input] : [] },
  });
  const initPrefs = settingsPage.match(/^const initPrefs = async \(\) => \{[\s\S]*?^\};/m)[0];
  await vm.runInContext(`${initPrefs}\ninitPrefs();`, options);
  assert.equal(input.value, 14);
  input.value = "3";
  await save();
  assert.equal(stored.settings[setting], 3);
  input.value = "-1";
  await save();
  assert.equal(stored.settings[setting], 3);

  vm.runInThisContext(defaults);
  globalThis.browser = globalThis.messenger = {
    storage,
    LegacyPrefs: { async getUserPref() { return null; } },
    Utilities: { updatePreferencesCache() {} },
  };
  const { Preferences } = await import(`data:text/javascript,${encodeURIComponent(preferences)}`);
  assert.equal((await Preferences.init()).ok, true);

  let handleNotification;
  const alerts = [];
  const backgroundLogs = [];
  const currentLicense = { isValid: false };
  let expireDuringScan = false;
  let platformVersion = "140.15.0";
  const messageAges = [10, 2];
  const scope = vm.createContext({
    Preferences,
    currentLicense,
    getRecentMessageIds,
    compareVersions,
    prefsReady: Promise.resolve({ ok: true }),
    Date: { now: () => now * 1000 },
    messenger: {
      NotifyTools: { onNotifyBackground: { addListener: listener => { handleNotification = listener; } } },
      runtime: { async getBrowserInfo() { return { version: platformVersion }; } },
      mailTabs: { async query() { return [{ id: tabId, displayedFolder: { id: "inbox" } }]; } },
      messages: {
        async query(options) {
          assert.equal(platformVersion, "140.15.0");
          assert.equal(options.folderId, "inbox");
          assert.equal(options.messagesPerPage, 1000);
          return { messages: [{ id: 0 }, { id: 1 }] };
        },
        async list(folderId, options) {
          assert.equal(platformVersion, "162.0");
          assert.equal(folderId, "inbox");
          assert.deepEqual(options, { sortType: "date", sortOrder: "descending" });
          return { id: "sorted", messages: [{ id: 0 }] };
        },
        async continueList(pageId) {
          assert.equal(pageId, "sorted");
          return { messages: [{ id: 1 }] };
        },
        async abortList(pageId) {
          assert.equal(pageId, "sorted");
        },
      },
      Utilities: {
        async getMessageReceivedTimes(ids, folderUri) {
          assert.equal(folderUri, uri);
          if (expireDuringScan) {
            currentLicense.isValid = false;
          }
          return ids.map(id => ({ id, received: now - messageAges[id] * day }));
        },
      },
      FiltersAPI: h.FiltersAPI,
      i18n: { getMessage: (key, substitutions) => [key, ...(substitutions ?? [])].join(" ") },
    },
    util: { slideAlert: (_title, text) => alerts.push(text) },
    console: { log: (...args) => backgroundLogs.push(args.join(" ")), error: console.error },
  });
  const listener = background.match(/^function registerNotifyListener\(\) \{[\s\S]*?^\}/m)[0];
  vm.runInContext(`${listener}\nregisterNotifyListener();`, scope);
  const run = () => handleNotification({
    func: "runRecentFilters",
    folderUri: uri,
    browsingContextId: paneId,
  });
  await Preferences.set("debug.notifications", true);
  await run();
  assert.equal(h.calls.length, 0);
  assert.equal(alerts.length, 0);
  assert.match(backgroundLogs.at(-1), /Skipped because the Pro license/);

  currentLicense.isValid = true;
  await run();
  assert.deepEqual(Array.from(h.calls.at(-1)[1]), [h.headers[1]]);
  assert.equal(alerts.at(-1), "filterRecent.startedOne");
  assert.match(backgroundLogs.at(-3), /Scan complete\. Message IDs going to the native filter runner: 1/);
  assert.match(backgroundLogs.at(-2), /Result: started\. Messages passed to Thunderbird: 1/);
  assert.match(backgroundLogs.at(-1), /Thunderbird accepted the notification request/);

  platformVersion = "162.0";
  messageAges[0] = 20;
  await Preferences.set(setting, -1.5);
  await run();
  assert.deepEqual(Array.from(h.calls.at(-1)[1]), h.headers);
  assert.equal(alerts.at(-1), "filterRecent.started 2");

  await Preferences.set("notifications.runFilter", false);
  const alertCount = alerts.length;
  await run();
  assert.equal(alerts.length, alertCount);
  assert.match(backgroundLogs.at(-1), /notifications\.runFilter is disabled/);

  messageAges[0] = 30;
  messageAges[1] = 31;
  await Preferences.set(setting, 12);
  await run();
  assert.equal(alerts.at(-1), "filterRecent.empty 12");
  await Preferences.set(setting, 1);
  await run();
  assert.equal(alerts.at(-1), "filterRecent.emptyOneDay");
  await Preferences.set(setting, 0);
  await run();
  assert.equal(alerts.at(-1), "filterRecent.empty 28");

  expireDuringScan = true;
  await run();
  assert.equal(h.calls.length, 3);
});
