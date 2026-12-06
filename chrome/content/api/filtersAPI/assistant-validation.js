/* Loaded into a private FiltersAPI scope, never a chrome window. */
this.createAssistantValidation = function ({ MailServices, Components, getFolder }) {
  const Ci = Components.interfaces;
  function findFilter(folder, name) {
    const list = folder.getEditableFilterList(null);
    const matches = Array.from({ length: list.filterCount }, (_, i) => list.getFilterAt(i)).filter(
      (filter) => filter.filterName === name
    );
    if (matches.length !== 1) {
      throw new Error("Filter unavailable or ambiguous");
    }
    return matches[0];
  }
  return function (request) {
    const folder = getFolder(request.sourceUri);
    if (!folder?.server) {
      throw new Error("Filter account unavailable");
    }
    const scope = folder.server.filterScope;
    let type = folder.getFlag(Ci.nsMsgFolderFlags.Newsgroup)
      ? Ci.nsMsgFilterType.NewsRule
      : Ci.nsMsgFilterType.InboxRule;
    for (const flag of request.filterTypes || []) {
      if (Ci.nsMsgFilterType[flag]) {
        type |= Ci.nsMsgFilterType[flag];
      }
    }
    const target = request.mergeFilterName ? findFilter(folder, request.mergeFilterName) : null;
    if (target) {
      type = target.filterType;
    }
    const dependencies = [];
    const collect = (filter) => {
      for (let i = 0; i < filter.actionCount; i++) {
        const action = filter.getActionAt(i);
        if (action.type === Ci.nsMsgFilterAction.Custom) {
          dependencies.push({ kind: "action", id: action.customId });
        }
      }
      for (const term of filter.searchTerms) {
        if (!term.matchAll && term.attrib === Ci.nsMsgSearchAttrib.Custom) {
          dependencies.push({ kind: "searchterm", id: term.customId, op: term.op });
        }
      }
    };
    if (request.archive) {
      dependencies.push({ kind: "action", id: "filtaquilla@mesquilla.com#archiveMessage" });
    }
    if (target) {
      collect(target);
    }
    if (request.template?.startsWith("quickFilterCustomTemplate")) {
      collect(findFilter(getFolder("mailbox://nobody@Local%20Folders"), request.template));
    }
    for (const name of request.mergeFilters || []) {
      collect(findFilter(folder, name));
    }
    // Enumerate the registry so a missing ID is distinct from a failed lookup.
    const actions = dependencies.some((d) => d.kind === "action")
      ? MailServices.filters.getCustomActions()
      : [];
    const terms = dependencies.some((d) => d.kind === "searchterm")
      ? MailServices.filters.getCustomTerms()
      : [];
    const missing = new Map();
    for (const dependency of dependencies) {
      if (!dependency.id) {
        throw new Error("Custom dependency has no identifier");
      }
      const providers = dependency.kind === "action" ? actions : terms;
      const provider = Array.from(providers).find((item) => item.id === dependency.id);
      const available =
        provider &&
        (dependency.kind === "action"
          ? provider.isValidForType(type, scope)
          : provider.getAvailable(scope, dependency.op) &&
            provider.getEnabled(scope, dependency.op));
      if (!available) {
        missing.set(`${dependency.kind}:${dependency.id}`, {
          kind: dependency.kind,
          id: dependency.id,
          name: provider?.name || dependency.id,
          registered: !!provider,
        });
      }
    }
    return [...missing.values()];
  };
};
