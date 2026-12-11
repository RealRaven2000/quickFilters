const fs = require("node:fs");
const path = require("node:path");
const { buildUsages, renderUsages } = require("./usage-tables.cjs");

const ts = require(process.argv[2] ? path.resolve(process.argv[2]) : "typescript");
const root = path.resolve(__dirname, "../..");
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const manifest = readJson(path.join(root, "manifest.json"));
const review = readJson(path.join(__dirname, "review.json"));
const serviceInterfaces = new Map(Object.entries(review.services));
const returnInterfaces = new Map(Object.entries(review.returnInterfaces));
const memberOwners = new Map(Object.entries(review.members));
const memberReceivers = new Map(Object.entries(review.memberReceivers));
const versionsDirectory = path.join(__dirname, "versions");
const snapshots = fs.readdirSync(versionsDirectory, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && fs.existsSync(path.join(versionsDirectory, entry.name, "api.json")))
  .map(entry => readJson(path.join(versionsDirectory, entry.name, "api.json")))
  .sort((a, b) => a.version.localeCompare(b.version, "en", { numeric: true }));
const paths = new Set();
const experiments = [];

function scan(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      scan(file);
    } else if (/\.(?:mjs|jsm|js|html|xhtml|xul|xml)$/i.test(file)) {
      paths.add(file);
    }
  }
}

scan(path.join(root, "chrome/content"));
for (const [name, definition] of Object.entries(manifest.experiment_apis)) {
  for (const context of ["parent", "child"]) {
    if (definition[context]?.script) {
      scan(path.dirname(path.resolve(root, definition[context].script)));
    }
  }
  const schema = readJson(path.join(root, definition.schema));
  experiments.push({ name, schema: definition.schema, parent: definition.parent?.script,
    child: definition.child?.script, namespaces: schema.map(({ namespace, functions, events }) =>
      ({ namespace, functions: functions ?? [], events: events ?? [] })) });
}

const relative = file => path.relative(root, file).split(path.sep).join("/");
const inputs = new Map();
const sourceKey = file => file.split(path.sep).join("/");
for (const file of [...paths].sort()) {
  const text = fs.readFileSync(file, "utf8");
  if (/\.(?:js|mjs|jsm)$/i.test(file)) {
    inputs.set(sourceKey(file), { file, text, lineOffset: 0 });
    continue;
  }
  // Keep the original line numbers for inline scripts. External scripts in
  // these documents are scanned as their own files.
  for (const script of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(script[1]) || !script[2].trim()) {
      continue;
    }
    const offset = script.index + script[1].length + "<script>".length;
    const body = script[2].replace(/<!\[CDATA\[|\]\]>/g, match => " ".repeat(match.length));
    inputs.set(sourceKey(file) + "." + offset + ".js",
      { file, text: body, lineOffset: text.slice(0, offset).split("\n").length - 1 });
  }
}

// Keep injected scripts in separate lexical scopes. A declaration in a
// different window's script does not make a name local to this one.
const options = { allowJs: true, checkJs: true, noEmit: true,
  lib: ["lib.esnext.d.ts", "lib.dom.d.ts"],
  target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
  moduleDetection: ts.ModuleDetectionKind.Force, strict: true };
const host = ts.createCompilerHost(options);
// Privileged imports need their own upstream types. Keep library declarations
// available without pulling add-on files outside the selected scan into scope.
host.resolveModuleNames = names => names.map(() => undefined);
const originalSource = host.getSourceFile.bind(host);
host.getSourceFile = (file, target, ...rest) => {
  const input = inputs.get(sourceKey(file));
  return input ? ts.createSourceFile(file, input.text, options.target, true, ts.ScriptKind.JS)
    : originalSource(file, target, ...rest);
};
const program = ts.createProgram([...inputs.keys()], options, host);
const checker = program.getTypeChecker();
const globals = new Map();
const annotations = new Map();
const declarations = new Map();
const windowWrites = new Map();
const interfaces = new Map();
const resolvedInterfaces = new Map();
const contracts = new Map();
const apiAccesses = new Map();
const calls = [];
const unresolvedCalls = [];
const standardCalls = new Set(["call", "apply", "bind"]);
const privilegedRoots = new Set([
  "AddonManager", "Cc", "ChromeUtils", "Ci", "Components", "Cr", "Cu",
  "ExtensionCommon", "ExtensionSupport", "IOUtils", "MailServices", "MailUtils",
  "NetUtil", "PathUtils", "Services", "XPCOMUtils", "messenger",
]);
const windowRoots = new Set(["window", "globalThis", "self", "top"]);
const globalConvention = /^g[A-Z][\w$]*$/;
const privilegedInterface = /^(?:nsI|mozI)[A-Z]\w*$/;
const intrinsicNames = new Set(["arguments", "globalThis", "undefined"]);
const standardWindowMembers = new Set(Object.getOwnPropertyNames(Object.prototype));

function add(map, name, location) {
  if (!map.has(name)) {
    map.set(name, new Map());
  }
  map.get(name).set(JSON.stringify(location), location);
}

function assignableMember(node) {
  return ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node);
}

function memberName(node) {
  if (ts.isPropertyAccessExpression(node)) {
    return node.name.text;
  }
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
    return node.argumentExpression.text;
  }
  return null;
}

function isStandard(symbol) {
  return symbol?.declarations?.some(declaration =>
    program.isSourceFileDefaultLibrary(declaration.getSourceFile()));
}

function valueSymbol(node) {
  if (ts.isShorthandPropertyAssignment(node.parent)) {
    return checker.getShorthandAssignmentValueSymbol(node.parent);
  }
  return checker.getSymbolAtLocation(node);
}

function isReference(node) {
  return !ts.isDeclarationName(node)
    && !ts.isLabelName(node)
    && !(assignableMember(node.parent) && node.parent.name === node)
    && !ts.isImportSpecifier(node.parent)
    && !ts.isExportSpecifier(node.parent);
}

function accessMode(node) {
  const parent = node.parent;
  if ((ts.isPostfixUnaryExpression(parent) || ts.isPrefixUnaryExpression(parent))
    && (parent.operator === ts.SyntaxKind.PlusPlusToken
      || parent.operator === ts.SyntaxKind.MinusMinusToken)) {
    return "read and write";
  }
  if (ts.isBinaryExpression(parent) && parent.left === node) {
    const operator = parent.operatorToken.kind;
    if (operator === ts.SyntaxKind.EqualsToken) {
      return "write";
    }
    if (operator >= ts.SyntaxKind.FirstAssignment && operator <= ts.SyntaxKind.LastAssignment) {
      return "read and write";
    }
  }
  return "read";
}

function argumentType(node) {
  if (ts.isSpreadElement(node)) {
    return null;
  }
  const type = checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(node));
  return type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown) ? null : checker.typeToString(type);
}

function resolve(node, seen = new Set()) {
  if (seen.has(node)) {
    return {};
  }
  seen.add(node);
  if (ts.isParenthesizedExpression(node)) {
    return resolve(node.expression, seen);
  }
  if (ts.isIdentifier(node)) {
    const declaration = valueSymbol(node)?.valueDeclaration;
    if (declaration && ts.isVariableDeclaration(declaration) && declaration.initializer) {
      const alias = resolve(declaration.initializer, seen);
      if (alias.path || alias.interface || alias.window) {
        return alias;
      }
    }
    if (declaration && ts.isBindingElement(declaration)
      && ts.isObjectBindingPattern(declaration.parent)
      && ts.isVariableDeclaration(declaration.parent.parent)
      && declaration.parent.parent.initializer) {
      const owner = resolve(declaration.parent.parent.initializer, seen);
      const key = declaration.propertyName ?? declaration.name;
      if (owner.path && (ts.isIdentifier(key) || ts.isStringLiteralLike(key))) {
        const qualified = owner.path + "." + key.text;
        return { path: qualified, interface: serviceInterfaces.get(qualified) };
      }
    }
    return { path: node.text, window: windowRoots.has(node.text)
      || /\b(?:Window|ChromeWindow|WindowProxy)\b/.test(argumentType(node) ?? "") };
  }
  if (assignableMember(node)) {
    const receiver = resolve(node.expression, seen);
    const name = memberName(node);
    if (!name) {
      return receiver.path ? { path: receiver.path + ".[computed]" } : {};
    }
    const qualified = receiver.path ? receiver.path + "." + name : null;
    return {
      path: receiver.window ? name : qualified,
      interface: serviceInterfaces.get(qualified),
      window: ["defaultView", "contentWindow", "ownerGlobal"].includes(name)
        || receiver.window && ["window", "self", "top", "parent", "opener"].includes(name),
    };
  }
  if (ts.isCallExpression(node) && assignableMember(node.expression)) {
    const name = memberName(node.expression);
    if (["QueryInterface", "getInterface", "createInstance", "getService"].includes(name)
      && node.arguments[0] && privilegedInterface.test(memberName(node.arguments[0]) ?? "")) {
      return { interface: memberName(node.arguments[0]) };
    }
    if (["getMostRecentWindow", "getMail3PaneWindow", "getMainWindow"].includes(name)) {
      return { window: true };
    }
    if (returnInterfaces.has(name)) {
      return { interface: returnInterfaces.get(name) };
    }
  }
  return {};
}

function inspectCall(node, source, location) {
  const callee = node.expression;
  const target = resolve(callee);
  const targetRoot = target.path?.split(".")[0];
  const member = memberName(callee);
  const receiverExpression = assignableMember(callee) ? callee.expression : null;
  const receiver = receiverExpression ? resolve(receiverExpression) : {};
  const receiverName = receiverExpression && (ts.isIdentifier(receiverExpression)
    ? receiverExpression.text : memberName(receiverExpression));
  const isProjectHelper = receiver.path === "quickFilters"
    || receiver.path?.startsWith("quickFilters.");
  if (!receiver.interface && !isProjectHelper && receiverName) {
    receiver.interface = memberReceivers.get(member)?.[receiverName];
  }
  const possibleOwners = isProjectHelper ? [] : memberOwners.get(member) ?? [];
  const qualified = receiver.interface && member
    ? receiver.interface + "." + member : possibleOwners.length ? member : target.path;
  const record = {
    api: qualified ?? member ?? callee.getText(source),
    expression: callee.getText(source),
    ...(possibleOwners.length && !receiver.interface ? { possibleOwners } : {}),
    ...location,
    arguments: node.arguments.map(argument =>
      ({ expression: argument.getText(source), inferredType: argumentType(argument) })),
  };
  if (receiver.interface || privilegedRoots.has(targetRoot)) {
    calls.push(record);
    if (receiver.interface) {
      add(resolvedInterfaces, receiver.interface, location);
    }
  } else if (possibleOwners.length || receiver.window || globalConvention.test(targetRoot ?? "")
    || (ts.isIdentifier(callee) && !valueSymbol(callee))) {
    calls.push({ ...record, needsReview: true });
  } else if (assignableMember(callee) && !standardCalls.has(member)) {
    const symbol = ts.isPropertyAccessExpression(callee) ? checker.getSymbolAtLocation(callee.name)
      : checker.getSymbolAtLocation(callee);
    if (!symbol || member === null) {
      unresolvedCalls.push(record);
    }
  }
}

function inspectSource(file, input) {
  const source = program.getSourceFile(file);
  const sourcePath = relative(input.file);
  if (!standardWindowMembers.has("document")) {
    const windowSymbol = checker.resolveName("window", source, ts.SymbolFlags.Value, false);
    if (!windowSymbol) {
      throw new Error("TypeScript's standard DOM library did not load.");
    }
    const windowType = checker.getTypeOfSymbolAtLocation(windowSymbol, source);
    checker.getPropertiesOfType(windowType).forEach(member => standardWindowMembers.add(member.name));
  }
  for (const diagnostic of program.getSyntacticDiagnostics(source)) {
    const line = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line + 1;
    throw new Error(sourcePath + ":" + (line + input.lineOffset) + ": "
      + ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
  }
  const locationOf = node => ({
    file: sourcePath,
    line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 + input.lineOffset,
  });
  for (const match of input.text.matchAll(/\/\*\s*globals?\s+([\s\S]*?)\*\//g)) {
    const line = source.getLineAndCharacterOfPosition(match.index).line + 1 + input.lineOffset;
    for (const name of match[1].matchAll(/(?:^|[\s,])([A-Za-z_$][\w$]*)(?:[ \t]*:[ \t]*(\w+))?/g)) {
      if (name[1] !== "quickFilters") {
        add(annotations, name[1], { file: sourcePath, line, mode: name[2] ?? "readonly" });
      }
    }
  }
  const declare = node => {
    if (ts.isIdentifier(node)) {
      if (node.text !== "quickFilters") {
        add(declarations, node.text, locationOf(node));
      }
    } else if (ts.isBindingPattern(node)) {
      for (const element of node.elements) {
        if (ts.isBindingElement(element)) {
          declare(element.name);
        }
      }
    }
  };
  for (const statement of source.statements) {
    if (ts.isVariableStatement(statement)) {
      statement.declarationList.declarations.forEach(declaration => declare(declaration.name));
    } else if ((ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement))
      && statement.name) {
      declare(statement.name);
    }
  }

  function visit(node) {
    if (ts.isIdentifier(node) && isReference(node) && node.text !== "quickFilters"
      && !intrinsicNames.has(node.text)) {
      const symbol = valueSymbol(node);
      if (!symbol || !symbol.declarations?.length) {
        add(globals, node.text, { ...locationOf(node), access: "bare", mode: accessMode(node) });
      }
    }
    if (assignableMember(node)) {
      const name = memberName(node);
      const receiver = resolve(node.expression);
      const location = locationOf(node);
      if (receiver.path === "Ci" || receiver.path === "Components.interfaces") {
        if (privilegedInterface.test(name ?? "")) {
          add(interfaces, name, location);
        }
      }
      if ((receiver.path === "Cc" || receiver.path === "Components.classes") && name?.startsWith("@")) {
        add(contracts, name, location);
      }
      const target = resolve(node);
      if (target.path && privilegedRoots.has(target.path.split(".")[0])) {
        add(apiAccesses, target.path, location);
      }
      if (name !== "quickFilters" && (receiver.window
        || (globalConvention.test(name ?? "") || name === "msgWindow") && !checker.getSymbolAtLocation(node))) {
        const symbol = ts.isPropertyAccessExpression(node) ? checker.getSymbolAtLocation(node.name)
          : checker.getSymbolAtLocation(node);
        const label = name ?? "[computed]";
        if (!isStandard(symbol) && !standardWindowMembers.has(label)) {
          add(globals, label, { ...location, access: node.getText(source), mode: accessMode(node) });
        }
        if (ts.isBinaryExpression(node.parent) && node.parent.left === node
          && node.parent.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
          add(windowWrites, label, location);
        }
      }
    }
    if (ts.isCallExpression(node) || ts.isNewExpression(node) && node.arguments) {
      inspectCall(node, source, locationOf(node));
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

for (const [file, input] of inputs) {
  inspectSource(file, input);
}

function entries(map) {
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "en"))
    .map(([name, sites]) => ({ name, sites: [...sites.values()] }));
}

const windowGlobals = entries(globals).map(entry => ({
  ...entry,
  category: globalConvention.test(entry.name) || entry.name === "msgWindow" ? "window global" : "other",
  eslintGlobals: [...(annotations.get(entry.name)?.values() ?? [])],
  projectDeclarations: [...(declarations.get(entry.name)?.values() ?? [])],
  projectWindowWrites: [...(windowWrites.get(entry.name)?.values() ?? [])],
}));
const typedUsages = buildUsages(snapshots, calls);
const result = {
  thunderbird: manifest.applications.gecko,
  scannedFiles: [...new Set([...inputs.values()].map(input => relative(input.file)))],
  experiments,
  interfaces: entries(interfaces),
  resolvedInterfaces: entries(resolvedInterfaces).filter(entry => !interfaces.has(entry.name)),
  contracts: entries(contracts),
  apiAccesses: entries(apiAccesses),
  reviewedSignatures: review.signatures,
  typedUsages,
  calls,
  unresolvedCalls,
  windowGlobals,
  topLevelDeclarations: entries(declarations),
  windowWrites: entries(windowWrites),
  eslintGlobals: entries(annotations),
};

function link(site, label = site.file + ":" + site.line) {
  return "[" + label + "](../../" + site.file + "#L" + site.line + ")";
}

function references(sites) {
  const distinct = new Map(sites.map(site => [site.file + ":" + site.line, site]));
  const firstInFile = new Map();
  for (const site of distinct.values()) {
    if (!firstInFile.has(site.file)) {
      firstInFile.set(site.file, site);
    }
  }
  return [...firstInFile.values()].map(site => link(site)).join(", ");
}

function code(text) {
  return "`" + text.replaceAll("|", "\\|").replaceAll("`", "'").replace(/\s+/g, " ") + "`";
}

function table(rows) {
  return rows.map(row => "| " + row.join(" | ") + " |");
}

const groupedCalls = new Map();
for (const call of calls) {
  if (!groupedCalls.has(call.api)) {
    groupedCalls.set(call.api, []);
  }
  groupedCalls.get(call.api).push(call);
}
const md = [
  "# quickFilters privileged API inventory", "",
  "Generated by `refresh-inventory.cjs`. See the [refresh instructions](README.md).",
  "The [machine-readable inventory](interfaces.json) includes every recorded site,",
  "argument expression, inferred JavaScript type, and unresolved member call.", "",
  "Thunderbird " + manifest.applications.gecko.strict_min_version + " through "
    + manifest.applications.gecko.strict_max_version + ". Scanned " + result.scannedFiles.length
    + " source files and " + experiments.length + " experiment schemas.", "",
  "See [version pins and beta spot checks](versions/README.md) for the source snapshots.", "",
  ...renderUsages(typedUsages, { code, link, table }),
  "## Thunderbird-style window globals", "",
  "Rows include bare references or explicit accesses through a window. The",
  "ESLint column records declaration hints. Project writes and declarations",
  "are listed to help distinguish add-on state from Thunderbird dependencies.", "",
  ...table([["Name", "References", "ESLint hints", "Project assignments or declarations"],
    ["---", "---", "---", "---"],
    ...windowGlobals.filter(entry => entry.category === "window global").map(entry => [
      code(entry.name), references(entry.sites), references(entry.eslintGlobals) || "—",
      references([...entry.projectDeclarations, ...entry.projectWindowWrites]) || "—"])]), "",
  "## Other external identifiers and window members", "",
  "Unqualified names may come from Thunderbird, an injected script, an",
  "experiment runtime, or a peer add-on. Their origin requires review.", "",
  ...table([["Name", "References", "ESLint hints", "Project assignments or declarations"],
    ["---", "---", "---", "---"],
    ...windowGlobals.filter(entry => entry.category === "other").map(entry => [
      code(entry.name), references(entry.sites), references(entry.eslintGlobals) || "—",
      references([...entry.projectDeclarations, ...entry.projectWindowWrites]) || "—"])]), "",
  "## Explicit interface references", "",
  ...table([["Interface", "Source files"], ["---", "---"],
    ...result.interfaces.map(entry => [code(entry.name), references(entry.sites)])]), "",
  "## Additional interfaces resolved from calls", "",
  ...table([["Interface", "Source files"], ["---", "---"],
    ...result.resolvedInterfaces.map(entry => [code(entry.name), references(entry.sites)])]), "",
  "## XPCOM class and service contracts", "",
  ...table([["Contract ID", "Source files"], ["---", "---"],
    ...result.contracts.map(entry => [code(entry.name), references(entry.sites)])]), "",
  "## Privileged calls and candidates", "",
  "Argument types in JSON are inferred from add-on JavaScript. A missing type",
  "means the scanner could not establish it. Consult the upstream IDL before",
  "using an inferred type as a compatibility contract.", "",
  ...table([["API or call expression", "Sites", "First reference per file", "Resolution"],
    ["---", "---", "---", "---"],
    ...[...groupedCalls.entries()].sort(([a], [b]) => a.localeCompare(b, "en")).map(([name, sites]) =>
      [code(name), String(sites.length), references(sites),
        sites.some(site => site.needsReview) ? "Review receiver or origin" : "Recognized receiver"])]), "",
  "## Experiment schema entry points", "",
  ...table([["Experiment", "Functions", "Events", "Schema"], ["---", "---", "---", "---"],
    ...experiments.map(experiment => [code(experiment.name),
      String(experiment.namespaces.flatMap(namespace => namespace.functions).length),
      String(experiment.namespaces.flatMap(namespace => namespace.events).length),
      "[Schema](../../" + experiment.schema + ")"])]), "",
];

fs.writeFileSync(path.join(__dirname, "interfaces.json"), JSON.stringify(result, null, 2) + "\n");
fs.writeFileSync(path.join(__dirname, "interfaces.md"), md.join("\n"));
console.log("Scanned %d sources, %d experiment schemas, %d privileged call sites or candidates, "
  + "%d external names, and %d unresolved member call sites.",
  result.scannedFiles.length, experiments.length, calls.length, windowGlobals.length, unresolvedCalls.length);
