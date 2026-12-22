import { createCostCalculator, resolveProduct, totalGrams } from "./costCalculator";
import { convertUnit } from "./unitConverter";

const price = (p, value, unit) => ({ price: p, weight: { value, unit } });
const ing = (item, quantity, unit = "g") => ({ item, quantity, unit });
const overrides = {
  "test salt": price(4, 1, "kg"),
  "test oil": price(10, 2, "L"),
  "test egg": price(3, 10, "piece"),
};

test("converts units both ways and refuses mismatches", () => {
  expect(convertUnit(500, "g", "kg")).toBe(0.5);
  expect(convertUnit(3, "kg", "g")).toBe(3000);
  expect(convertUnit(250, "ml", "L")).toBe(0.25);
  expect(convertUnit(2, "Pcs", "piece")).toBe(2);
  expect(convertUnit(2, "pcs", "g")).toBeNull();
});

test("prices ingredients across units", () => {
  const { costOf } = createCostCalculator({ overrides });
  expect(costOf("Test Salt", 500, "g").cost).toBeCloseTo(2);
  expect(costOf("test oil", 500, "ml").cost).toBeCloseTo(2.5);
  expect(costOf("test egg", 2, "ea").cost).toBeCloseTo(0.6);
  expect(costOf("test egg", 50, "g")).toEqual({ cost: 0, missing: ["test egg"] });
});

test("sub-recipes use the current recipes and report what is missing", () => {
  const sauce = { name: "Test Sauce", ingredients: [ing("test salt", 1, "kg"), ing("Water", 900), ing("mystery", 100)] };
  const { costOf } = createCostCalculator({ recipes: [sauce], overrides });
  expect(costOf("test sauce", 200, "g")).toEqual({ cost: 0.4, missing: ["mystery"] });
  expect(costOf("test sauce", 1, "set").cost).toBeCloseTo(4);
  expect(costOf("test sauce", 2, "ea")).toEqual({ cost: 0, missing: ["test sauce"] });
});

test("recipes that contain themselves or each other do not loop", () => {
  const kana = { name: "Kana", ingredients: [ing("kana", 100), ing("test salt", 100)] };
  const a = { name: "A", ingredients: [ing("B", 100)] };
  const b = { name: "B", ingredients: [ing("A", 100)] };
  const { batchOf, costOfRow } = createCostCalculator({ recipes: [kana, a, b], overrides });
  expect(batchOf(kana)).toEqual({ cost: 0.4, grams: 200, missing: ["kana"] });
  expect(costOfRow(kana, "kana", 100, "g")).toEqual({ cost: 0, missing: ["kana"] });
  expect(batchOf(a).missing).toEqual(["A"]);
});

test("a saved entry without a price keeps the built-in price", () => {
  expect(resolveProduct("Anchovy Powder", { "anchovy powder": price(0, 0, "g") }).price).toBe(18);
});

test("total weight converts kg and skips pieces", () => {
  expect(totalGrams([ing("a", 3, "kg"), ing("b", 500), ing("c", 2, "pcs")])).toBe(3500);
});
