import assert from "node:assert/strict";
// Merge candidate discovery and selection are tracked in issue 417.
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../../../chrome/content/api/filtersAPI/implementation.js", import.meta.url), "utf8");
const start = source.indexOf("getFilters: async function (");
const end = source.indexOf("\n        },\n      },", start);
assert.ok(start >= 0 && end > start);
const method = source.slice(start, end + "\n        }".length);
const FA = { MoveToFolder: 1, CopyToFolder: 2, MarkFlagged: 3, Delete: 4, AddTag: 5, Custom: 6 };

function fixture(filters, { inbox = false, firstOnly = false } = {}) {
  const list = { filterCount: filters.length, getFilterAt: i => filters[i] };
  const target = { flags: inbox ? 0x1000 : 0 };
  const folder = { server: { key: "server" }, getEditableFilterList: () => list };
  const util = { FolderFlags: { Inbox: 0x1000 }, logDebug() {},
    getMsgFolderFromUri: uri => uri === "target" ? target : folder };
  const scope = vm.createContext({ Components: { interfaces: { nsMsgFilterAction: FA } },
    Services: { wm: { getMostRecentWindow: () => ({ quickFilters: { Util: util,
      Preferences: { getBoolPref: key => key === "assistant.merge.firstActionOnly" && firstOnly } } }) } },
    console: { log() {}, warn() {} } });
  return vm.runInContext(`({${method}})`, scope).getFilters;
}

function filter(name, ...actions) {
  return { filterName: name, enabled: true, actionCount: actions.length, getActionAt: i => actions[i] };
}
const move = uri => ({ type: FA.MoveToFolder, targetFolderUri: uri });
const flag = { type: FA.MarkFlagged };

test("starred message outside Inbox offers both flag and current-folder targets", async () => {
  const get = fixture([filter("move", move("target")), filter("flag", flag),
    filter("other folder", move("other")), filter("both", move("target"), flag)]);
  const result = await get("source", "target", FA.MarkFlagged);
  assert.deepEqual(Array.from(result, item => item.filterName), ["move", "flag", "both"]);
});

test("starred Inbox message does not infer a move to Inbox", async () => {
  const get = fixture([filter("move", move("target")), filter("flag", flag)], { inbox: true });
  assert.deepEqual(Array.from(await get("source", "target", FA.MarkFlagged), item => item.filterName), ["flag"]);
  assert.deepEqual(Array.from(await get("source", "target", FA.MoveToFolder), item => item.filterName), ["move"]);
});

test("first-action preference limits discovery; otherwise later actions can match", async () => {
  const filters = [filter("later move", move("other"), move("target")), filter("later flag", move("other"), flag)];
  assert.deepEqual(Array.from(await fixture(filters)("source", "target", FA.MarkFlagged), item => item.filterName), ["later move", "later flag"]);
  assert.equal((await fixture(filters, { firstOnly: true })("source", "target", FA.MarkFlagged)).length, 0);
});

test("handoff resolves the selected name even when legacy candidates differ", async () => {
  const worker = readFileSync(new URL("../../../chrome/content/qFilters-worker.js", import.meta.url), "utf8");
  const begin = worker.indexOf("if (!isCancelled && mergedFilter) {");
  const finish = worker.indexOf("\n          }\n\n          // user cancels:", begin);
  assert.ok(begin >= 0 && finish > begin);
  const selected = filter("move", move("target"));
  const legacy = [filter("different", flag)];
  const context = vm.createContext({ isCancelled: false,
    mergedFilter: { index: 3, filterName: "move" }, params: {}, resultData: {},
    filtersList: { filterCount: 1, getFilterAt: () => selected }, matchingFilters: legacy,
    selectedMergedFilterIndex: -1,
    quickFilters: { Util: { logDebug() {}, logDebugOptional() {} }, Preferences: { getCurrentFilterTemplate() {} } },
    util: { logToConsole() {}, async popupAlert() { throw new Error("unexpected alert"); } } });
  const run = vm.runInContext(`(async function() { ${worker.slice(begin, finish)}; return selectedMergedFilterIndex; })`, context);
  assert.equal(await run(), 0);
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0], selected);
});
