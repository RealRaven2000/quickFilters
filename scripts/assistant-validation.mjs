// Background-owned validation and warning policy; no native Thunderbird objects cross this boundary.
export function createAssistantValidator({ inspect, getPreference, logger = console }) {
  return async function (context, selection = {}) {
    try {
      if (!context?.sourceUri) {
        throw new Error("Assistant validation context unavailable");
      }
      const filterTypes = [];
      if (getPreference("newfilter.autorun")) {
        filterTypes.push("Incoming", "Manual");
      }
      for (const [pref, flag] of [["runAfterPlugins", "PostPlugin"], ["runArchiving", "Archive"],
        ["runPostOutgoing", "PostOutgoing"], ["runPeriodically", "Periodic"]]) {
        if (getPreference(`newfilter.${pref}`)) {
          filterTypes.push(flag);
        }
      }
      const dependencies = await inspect({
        sourceUri: context.sourceUri, archive: context.archive, filterTypes,
        template: context.mergeList ? "" : selection.template || "",
        mergeFilterName: selection.mergeFilter?.filterName || "",
        mergeFilters: context.mergeList ? context.mergeFilters : [],
      });
      return dependencies.map(dependency => {
        const archive = dependency.kind === "action" && dependency.id === "filtaquilla@mesquilla.com#archiveMessage";
        return {
          code: `${dependency.kind}-missing`,
          messageKey: `assistant.warnings.${dependency.kind}-missing`,
          substitutions: [archive ? { messageKey: "assistant.action.archive" } : { text: dependency.name }],
          ...(archive ? { helpMessageKey: "assistant.warnings.archive-help" } : {}),
          blocking: true,
        };
      });
    } catch (error) {
      logger.error("Assistant dependency validation failed", error);
      return [{ code: "validation-error", messageKey: "assistant.warnings.validation-error", blocking: true }];
    }
  };
}
