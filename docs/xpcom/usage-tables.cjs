function compatibleArgument(argument, parameter) {
  const type = argument.inferredType;
  if (!type) {
    return true;
  }
  if (parameter.type === "boolean") {
    return type === "boolean" || type === "true" || type === "false";
  }
  if (type === "boolean") {
    return false;
  }
  return true;
}

function compatibleArguments(args, parameters) {
  const minimum = parameters.filter(parameter => !parameter.optional).length;
  return args.length >= minimum && args.length <= parameters.length
    && args.every((argument, position) => compatibleArgument(argument, parameters[position]));
}

function signatureGroups(snapshots) {
  const apis = new Map();
  for (const snapshot of snapshots) {
    for (const [file, declarations] of Object.entries(snapshot.idl)) {
      for (const declaration of declarations) {
        if (!apis.has(declaration.api)) {
          apis.set(declaration.api, new Map());
        }
        const groups = apis.get(declaration.api);
        const key = JSON.stringify([declaration.returns, declaration.parameters]);
        if (!groups.has(key)) {
          groups.set(key, { ...declaration, sources: [] });
        }
        groups.get(key).sources.push({
          version: snapshot.version,
          source: snapshot.comm.repository + "/file/" + snapshot.comm.revision + "/" + file,
        });
      }
    }
  }
  return apis;
}

function buildUsages(snapshots, calls) {
  const byInterface = new Map();
  for (const [api, groups] of signatureGroups(snapshots)) {
    const observed = calls.filter(call => call.api === api);
    if (!observed.length) {
      continue;
    }
    const variants = [...groups.values()];
    const examples = new Map();
    for (const call of observed) {
      const key = JSON.stringify(call.arguments.map(argument => argument.expression));
      if (examples.has(key)) {
        continue;
      }
      const matching = variants.filter(variant => compatibleArguments(call.arguments, variant.parameters));
      const namedArguments = call.arguments.map((argument, index) => {
        const forms = matching.map(variant =>
          variant.parameters[index].type + " " + variant.parameters[index].name);
        return { ...argument, declaredRoles: [...new Set(forms)] };
      });
      examples.set(key, { file: call.file, line: call.line, namedArguments,
        matchingVersions: matching.flatMap(variant => variant.sources.map(source => source.version)) });
    }
    const separator = api.indexOf(".");
    const owner = api.slice(0, separator);
    if (!byInterface.has(owner)) {
      byInterface.set(owner, []);
    }
    byInterface.get(owner).push({ member: api.slice(separator + 1), variants,
      observationCount: observed.length, examples: [...examples.values()] });
  }
  return [...byInterface].map(([owner, members]) => ({ owner, members }));
}

function renderUsages(usages, { code, link, table }) {
  const rows = [
    "## Typed parameters and observed usage", "",
    "Each example uses upstream parameter names to explain the add-on’s",
    "actual arguments. A slash means the same argument position has different",
    "declared roles across the pinned versions. The matching step screens for",
    "argument count and known boolean types.",
    "These examples describe the source. They do not prove which version",
    "takes a given branch or that a call passes strict type checking.", "",
  ];
  for (const { owner, members } of usages) {
    rows.push("### " + code(owner), "");
    rows.push(...table([
      ["Method", "Pinned XPIDL signatures", "Observed arguments"],
      ["---", "---", "---"],
      ...members.map(({ member, variants, examples, observationCount }) => {
        const signatures = variants.map(variant => {
          const sources = variant.sources.map(source =>
            "[" + source.version + "](" + source.source + ")").join(", ");
          const parameters = variant.parameters.map(parameter =>
            (parameter.optional ? "[optional] " : "") + parameter.type + " " + parameter.name);
          const declaration = variant.returns + " " + member;
          const display = parameters.length > 3
            ? [code(declaration + "("), ...parameters.map((parameter, index) =>
              code(parameter + (index === parameters.length - 1 ? ")" : ",")))].join("<br>")
            : code(declaration + "(" + parameters.join(", ") + ")");
          return sources + " " + display;
        }).join("<br>");
        const usage = examples.slice(0, 3).map(example => {
          const bindings = example.namedArguments.map(argument => {
            const roles = argument.declaredRoles.join(" / ");
            return (roles ? roles + " ← " : "unmapped ← ") + argument.expression;
          });
          return (bindings.length ? bindings.map(code).join("<br>") : code("no arguments"))
            + " · " + link(example, "source");
        });
        if (examples.length > 3) {
          usage.push((examples.length - 3) + " more patterns in the JSON inventory");
        }
        const count = observationCount === 1 ? "1 call" : observationCount + " calls";
        return [code(member + "()") + "<br>" + count,
          signatures, usage.join("<br><br>")];
      }),
    ]), "");
  }
  return rows;
}

module.exports = { buildUsages, renderUsages };
