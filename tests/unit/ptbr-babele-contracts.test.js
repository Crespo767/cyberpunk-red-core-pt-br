import { readdirSync, readFileSync } from "node:fs";
import yaml from "js-yaml";
import { describe, expect, it } from "vitest";

// The sheet links translated documents by their translated names, so a
// renamed table or item must be renamed everywhere that refers to it.
const load = (pack) =>
  JSON.parse(
    readFileSync(
      new URL(
        `../../src/babele/pt-BR/cyberpunk-red-core.${pack}.json`,
        import.meta.url,
      ),
      "utf8",
    ),
  );
const names = (pack) =>
  Object.values(load(pack).entries).map((entry) => entry.name);

describe("PT-BR critical injury tables", () => {
  // _rollCriticalInjury finds the injury compendium by the table's name
  // (GetCompendiumIdByLabel) and the injury by the drawn result's text.
  const tables = Object.entries(
    load("internal_critical-injury-tables").entries,
  );
  const packFor = {
    "Critical Injuries (Body)": "core_critical-injuries-body",
    "Critical Injuries (Head)": "core_critical-injuries-head",
  };

  it.each(tables)("%s matches its compendium", (original, table) => {
    const pack = load(packFor[original]);
    expect(table.name).toBe(pack.label);
    const injuries = Object.values(pack.entries).map((entry) => entry.name);
    const results = Object.values(table.results[0]);
    expect(results.filter((result) => !injuries.includes(result))).toEqual([]);
  });
});

describe("PT-BR drug effects", () => {
  // CPRDrug.snort() enables the effect whose name equals system.consumed, so
  // a translated effect name needs the matching translated consumed value.
  const drugs = Object.entries(load("core_drugs").entries).filter(
    ([, entry]) => entry.effects,
  );

  it.each(drugs)("%s consumes one of its translated effects", (_, drug) => {
    const effects = Object.values(drug.effects).map((effect) => effect.name);
    expect(effects).toContain(drug.consumed);
  });
});

describe("PT-BR active effect names", () => {
  // Babele copies the original effect name onto the item unless the entry
  // lists it under `effects`, so every compendium effect needs a translation.
  const packDirs = {
    core_cyberware: "core/cyberware",
    core_gear: "core/gear",
    core_programs: "core/programs",
    "core_critical-injuries-body": "core/critical-injuries-body",
    "core_critical-injuries-head": "core/critical-injuries-head",
  };
  const cases = Object.entries(packDirs).flatMap(([pack, dir]) => {
    const root = new URL(`../../src/packs/${dir}/`, import.meta.url);
    return readdirSync(root, { recursive: true })
      .filter((file) => file.endsWith(".yaml"))
      .map((file) => yaml.load(readFileSync(new URL(file, root), "utf8")))
      .filter((doc) => doc.effects?.length)
      .map((doc) => [pack, doc.name, doc.effects.map((e) => e.name)]);
  });

  it.each(cases)("%s / %s translates its effects", (pack, item, effects) => {
    const translated = load(pack).entries[item]?.effects ?? {};
    expect(effects.filter((name) => !translated[name]?.name)).toEqual([]);
  });
});

describe("PT-BR DV tables", () => {
  // Weapons store the translated table name; Autofire appends a literal
  // " (Autofire)" to it (cpr-loadable.js, cpr-actor-sheet.js).
  const tables = names("internal_dv-tables");

  it.each(["core_weapons", "core_cyberware", "core_upgrades"])(
    "every dvTable in %s names an existing table",
    (pack) => {
      const missing = Object.values(load(pack).entries)
        .map((entry) => entry.dvTable)
        .filter((dvTable) => dvTable && !tables.includes(dvTable));
      expect(missing).toEqual([]);
    },
  );

  it("pairs every Autofire table with its base table", () => {
    const orphans = tables
      .filter((name) => name.endsWith(" (Autofire)"))
      .filter((name) => !tables.includes(name.replace(" (Autofire)", "")));
    expect(orphans).toEqual([]);
    expect(tables.filter((name) => name.endsWith(" (Autofire)"))).toHaveLength(
      2,
    );
  });
});
