import { describe, expect, it } from "vitest";
import blackIceDataFromProgram from "../../src/modules/actor/black-ice-from-program.js";

const program = (blackIceType) => ({
  name: "Hellhound",
  img: "hellhound.svg",
  system: {
    blackIceType,
    per: 6,
    spd: 6,
    atk: 6,
    def: 2,
    rez: { value: 20, max: 20, transactions: [] },
    damage: { standard: "2d6", blackIce: "4d6" },
    description: { value: "<p>Sets the deck on fire.</p>" },
  },
});

describe("blackIceDataFromProgram", () => {
  it("copies the program's Black ICE type into the actor class", () => {
    expect(
      blackIceDataFromProgram(program("antiprogram"))["system.class"],
    ).toBe("antiprogram");
  });

  it("takes the damage that matches the Black ICE type", () => {
    expect(
      blackIceDataFromProgram(program("antipersonnel"))["system.damage"],
    ).toBe("2d6");
    expect(
      blackIceDataFromProgram(program("antiprogram"))["system.damage"],
    ).toBe("4d6");
  });

  it("copies identity, stats and notes", () => {
    expect(blackIceDataFromProgram(program("antipersonnel"))).toMatchObject({
      name: "Hellhound",
      img: "hellhound.svg",
      "system.stats": {
        per: 6,
        spd: 6,
        atk: 6,
        def: 2,
        rez: { value: 20, max: 20 },
      },
      "system.notes": "<p>Sets the deck on fire.</p>",
    });
  });
});
