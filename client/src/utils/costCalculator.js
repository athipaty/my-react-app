import products from "../productPrice";
import { convertUnit } from "./unitConverter";
import { resolveLinkedRecipe } from "./recipeResolver";

const norm = (s) => String(s ?? "").toLowerCase().trim();

const seedByName = new Map(products.map((p) => [norm(p.name), p]));

const isPriced = (p) => p?.price > 0 && p?.weight?.value > 0;

// A saved price wins over the built-in list. Saved entries without a usable
// price exist too (e.g. only a photo was added) and don't hide the built-in one.
export function resolveProduct(name, overrides = {}) {
  const key = norm(name);
  if (isPriced(overrides[key])) return overrides[key];
  const seed = seedByName.get(key);
  return isPriced(seed) ? seed : null;
}

export const totalGrams = (ingredients = []) =>
  ingredients.reduce((sum, i) => sum + (convertUnit(Number(i.quantity) || 0, i.unit, "g") ?? 0), 0);

/**
 * Costs ingredients from saved prices and, for sub-recipes, from the current
 * recipes. `missing` names everything that could not be costed, so a total
 * that is too low is never shown as if it were complete.
 */
export function createCostCalculator({ recipes = [], overrides = {} }) {
  const batches = new Map(); // recipe → { cost, grams, missing }
  const inProgress = new Set();

  function batchOf(recipe) {
    if (batches.has(recipe)) return batches.get(recipe);
    inProgress.add(recipe);
    let cost = 0;
    const missing = new Set();
    (recipe.ingredients || []).forEach((ing) => {
      const part = costOf(ing.item, ing.quantity, ing.unit);
      cost += part.cost;
      part.missing.forEach((m) => missing.add(m));
    });
    inProgress.delete(recipe);
    const batch = { cost, grams: totalGrams(recipe.ingredients), missing: [...missing] };
    batches.set(recipe, batch);
    return batch;
  }

  function costOf(name, quantity, unit) {
    const qty = Number(quantity) || 0;
    if (!name || qty <= 0 || norm(name) === "water") return { cost: 0, missing: [] };

    const product = resolveProduct(name, overrides);
    if (product) {
      const inProductUnit = convertUnit(qty, unit, product.weight.unit);
      if (inProductUnit !== null) {
        return { cost: (inProductUnit / product.weight.value) * product.price, missing: [] };
      }
    }

    // A recipe that lists its own name (Kana contains kana) means the raw item.
    const recipe = resolveLinkedRecipe(name, recipes);
    if (recipe && !inProgress.has(recipe)) {
      const batch = batchOf(recipe);
      const sets = convertUnit(qty, unit, "set"); // 1 set = the whole recipe
      const grams = convertUnit(qty, unit, "g");
      const share = sets ?? (grams !== null && batch.grams > 0 ? grams / batch.grams : null);
      if (share !== null) return { cost: share * batch.cost, missing: batch.missing };
    }

    return { cost: 0, missing: [String(name).trim()] };
  }

  // Cost of one row of an open recipe, where the recipe's own name is the raw item.
  function costOfRow(recipe, name, quantity, unit) {
    inProgress.add(recipe);
    try {
      return costOf(name, quantity, unit);
    } finally {
      inProgress.delete(recipe);
    }
  }

  return { costOf, costOfRow, batchOf };
}
