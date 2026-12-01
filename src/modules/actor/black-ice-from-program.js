/**
 * Actor update data that configures a Black ICE actor from a Black ICE program.
 *
 * @param {Item} program - a program item of class "blackice"
 * @returns {Object} - update data for the Black ICE actor
 */
export default function blackIceDataFromProgram(program) {
  const { system } = program;
  return {
    name: program.name,
    img: program.img,
    "system.class": system.blackIceType,
    "system.stats": {
      per: system.per,
      spd: system.spd,
      atk: system.atk,
      def: system.def,
      rez: system.rez,
    },
    "system.damage":
      system.blackIceType === "antiprogram"
        ? system.damage.blackIce
        : system.damage.standard,
    "system.notes": system.description.value,
  };
}
