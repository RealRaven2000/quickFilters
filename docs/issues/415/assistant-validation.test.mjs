import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import vm from "node:vm";
import { createAssistantValidator } from "../../../scripts/assistant-validation.mjs";

const root = new URL("../../../", import.meta.url);
const archiveId = "filtaquilla@mesquilla.com#archiveMessage";
function fixture() {
  const actions = [], terms = [], filters = [];
  const folder = {
    server: { filterScope: 7 }, getFlag: () => false,
    getEditableFilterList: () => ({ filterCount: filters.length, getFilterAt: i => filters[i] }),
  };
  const scope = {};
  vm.runInNewContext(fs.readFileSync(new URL("chrome/content/api/filtersAPI/assistant-validation.js", root), "utf8"), scope);
  const inspect = scope.createAssistantValidation({
    MailServices: { filters: { getCustomActions: () => actions, getCustomTerms: () => terms } },
    Components: { interfaces: {
      nsMsgFilterType: { InboxRule: 1, NewsRule: 2, Manual: 4 }, nsMsgFolderFlags: { Newsgroup: 1 },
      nsMsgFilterAction: { Custom: -1 }, nsMsgSearchAttrib: { Custom: -2 },
    } },
    getFolder: uri => uri ? folder : null,
  });
  return { actions, terms, filters, inspect,
    request: { sourceUri: "imap://test", archive: false, filterTypes: ["Manual"] } };
}
function filter(name, actions = [], searchTerms = []) {
  return { filterName: name, filterType: 8, actionCount: actions.length,
    getActionAt: i => actions[i], searchTerms };
}

test("Archive detects absent and disabled providers, then clears after enabling", () => {
  const f = fixture();
  f.request.archive = true;
  assert.equal(f.inspect(f.request)[0].registered, false);
  let enabled = false;
  f.actions.push({ id: archiveId, name: "Archive", isValidForType: (type, scope) => {
    assert.equal(type, 5);
    assert.equal(scope, 7);
    return enabled;
  } });
  assert.equal(f.inspect(f.request)[0].registered, true);
  enabled = true;
  assert.equal(f.inspect(f.request).length, 0);
});

test("ordinary operations do not require Archive", () => {
  const f = fixture();
  assert.equal(f.inspect(f.request).length, 0);
});

test("custom template checks actions and search operators without changing the template", () => {
  const f = fixture();
  const template = filter("quickFilterCustomTemplate: test", [{ type: -1, customId: "missing-action" }],
    [{ attrib: -2, customId: "regex", op: 12, beginsGrouping: 1, endsGrouping: 1 }]);
  f.filters.push(template);
  const before = JSON.stringify(template);
  f.terms.push({ id: "regex", name: "Body regex", getAvailable: (scope, op) => scope === 7 && op === 12,
    getEnabled: () => false });
  f.request.template = template.filterName;
  const missing = f.inspect(f.request);
  assert.equal(missing.length, 2);
  assert.equal(missing[1].name, "Body regex");
  assert.equal(JSON.stringify(template), before);
  f.request.template = "from";
  assert.equal(f.inspect(f.request).length, 0);
});

test("merge uses target filter type and validates all selected filters", () => {
  const f = fixture();
  f.filters.push(filter("target"), filter("other", [{ type: -1, customId: "custom" }]));
  f.request.mergeFilterName = "target";
  f.request.mergeFilters = ["target", "other"];
  f.actions.push({ id: "custom", isValidForType: type => type === 8 });
  assert.equal(f.inspect(f.request).length, 0);
  f.actions.length = 0;
  assert.equal(f.inspect(f.request)[0].id, "custom");
});

test("provider exceptions produce a validation error, not a missing-action diagnosis", async () => {
  const f = fixture();
  f.actions.push({ id: archiveId, isValidForType: () => { throw Error("provider failed"); } });
  const validate = createAssistantValidator({ inspect: f.inspect, getPreference: () => false, logger: { error() {} } });
  const warnings = await validate({ sourceUri: "imap://test", archive: true });
  assert.equal(warnings[0].code, "validation-error");
  assert.equal(warnings[0].blocking, true);
});

test("background warnings use localized names and preserve literal provider names as text", async () => {
  const validate = createAssistantValidator({ getPreference: () => false, inspect: async () => [
    { kind: "action", id: archiveId }, { kind: "searchterm", id: "custom", name: "<custom>" },
  ] });
  const warnings = await validate({ sourceUri: "imap://test", archive: true });
  assert.equal(warnings[0].substitutions[0].messageKey, "assistant.action.archive");
  assert.equal(warnings[1].messageKey, "assistant.warnings.searchterm-missing");
  assert.equal(warnings[1].substitutions[0].text, "<custom>");
});

function assistantFixture(sendMessage) {
  const sandbox = { quickFilters: {}, console, messenger: { runtime: { sendMessage } }, browser: { runtime: { sendMessage } } };
  vm.runInNewContext(fs.readFileSync(new URL("html/assistant-dlg.js", root), "utf8"), sandbox);
  const assistant = sandbox.quickFilters.Assistant;
  assistant.originalValidationSelection = assistant.validationSelection;
  assistant.originalEnableCreate = assistant.enableCreate;
  assistant.enableCreate = () => {};
  assistant.renderWarnings = warnings => { assistant.warnings = warnings; };
  assistant.validationSelection = () => ({ template: assistant.testTemplate });
  assistant.testTemplate = "old";
  return assistant;
}

test("late validation of an old template cannot overwrite the current valid selection", async () => {
  const pending = [];
  const assistant = assistantFixture(() => new Promise(resolve => pending.push(resolve)));
  const old = assistant.validateSelection();
  assistant.testTemplate = "new";
  const current = assistant.validateSelection();
  pending[1]([]);
  assert.equal(await current, true);
  pending[0]([{ blocking: true }]);
  assert.equal(await old, false);
  assert.equal(assistant.warnings.length, 0);
});

test("Next including silent merge stops on a blocking warning", async () => {
  const assistant = assistantFixture(async () => [{ blocking: true }]);
  let released = false;
  assistant.blocks = { tryBlock: () => false, release: () => { released = true; } };
  assistant.getPref = () => { throw Error("Must not progress to filter creation"); };
  await assistant.next();
  assert.equal(released, true);
  assert.equal(assistant.hasSentResult, false);
});

test("rejected final validation leaves the assistant open and able to cancel", async () => {
  const assistant = assistantFixture(async () => ({ accepted: false, warnings: [{ blocking: true }] }));
  assert.equal(await assistant.sendValidatedResult("success", { template: "from" }), false);
  assert.equal(assistant.hasSentResult, false);
  assert.equal(assistant.warnings[0].blocking, true);
});

test("hidden old template is not validated until the template page is reached", () => {
  const assistant = assistantFixture(async () => []);
  let page = "stepMerge";
  Object.defineProperties(assistant, {
    currentPage: { get: () => page },
    TemplateList: { get: () => ({ value: "quickFilterCustomTemplate: old" }) },
  });
  // The actual method uses document only for the merge checkbox.
  const context = { document: { getElementById: () => ({ checked: false }) }, quickFilters: {} };
  vm.runInNewContext(fs.readFileSync(new URL("html/assistant-dlg.js", root), "utf8"), context);
  const selection = context.quickFilters.Assistant.validationSelection;
  assert.equal(selection.call(assistant).template, "");
  page = "stepDetail";
  assert.equal(selection.call(assistant).template, "quickFilterCustomTemplate: old");
});

test("existing button-enable callbacks cannot bypass pending or blocking validation", () => {
  const assistant = assistantFixture(async () => []);
  const button = {};
  Object.defineProperty(assistant, "NextButton", { get: () => button });
  assistant.validationPending = true;
  assistant.originalEnableCreate(true);
  assert.equal(button.disabled, true);
  assistant.validationPending = false;
  assistant.warnings = [{ blocking: true }];
  assistant.originalEnableCreate(true);
  assert.equal(button.disabled, true);
  assistant.warnings = [];
  assistant.originalEnableCreate(true);
  assert.equal(button.disabled, false);
});

test("fresh final validation detects an action removed after a successful check", async () => {
  const f = fixture();
  f.actions.push({ id: archiveId, name: "Archive", isValidForType: () => true });
  const validate = createAssistantValidator({ inspect: f.inspect, getPreference: () => false });
  const context = { sourceUri: "imap://test", archive: true };
  assert.equal((await validate(context)).length, 0);
  f.actions.length = 0;
  assert.equal((await validate(context))[0].blocking, true);
});
