import IngredientRow from "./IngredientRow";
import { totalGrams } from "../utils/costCalculator";

export default function RecipeDetail({
  recipe,
  qtyInputs,
  onQtyChange,
  onQtyBlur,
  onOpenRecipe,
  onImage,
  onEdit,
  isActive,
  onToggleActive,
  toggleDisabled,
  getPrice,
  missingCosts = [],
  allRecipes = [],
  knownImages = {},
}) {
  const hasIngredients = recipe.ingredients && recipe.ingredients.length > 0;

  const totalQty = hasIngredients
    ? totalGrams(recipe.ingredients.map((ing) => ({ ...ing, quantity: qtyInputs[ing.item] })))
    : 0;

  const totalPrice = hasIngredients
    ? recipe.ingredients.reduce((sum, ing) => {
        return sum + getPrice(ing.item, Number(qtyInputs[ing.item]), ing.unit);
      }, 0)
    : 0;

  return (
    <>
      <div className="flex items-center justify-center gap-3 mb-3 animate-fade-slide-in">
        <h2 className="text-2xl font-bold text-center dark:text-gray-100">{recipe.name}</h2>
      </div>

      <div className="flex items-center justify-between gap-3 mb-3 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
        <div>
          <p className="text-[13px] text-gray-600 dark:text-gray-400">
            {missingCosts.length > 0 ? "Cost so far (prices missing)" : "Total cost"}
          </p>
          <p className="text-2xl font-bold text-green-700 dark:text-green-400">${totalPrice.toFixed(2)}</p>
        </div>
        {onToggleActive && (
          <button
            role="switch"
            aria-checked={isActive}
            onClick={onToggleActive}
            disabled={toggleDisabled}
            className="flex items-center gap-2 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 disabled:opacity-50"
          >
            On menu
            <span className={`w-12 h-7 rounded-full p-1 transition-colors ${isActive ? "bg-green-600" : "bg-gray-400 dark:bg-gray-600"}`}>
              <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${isActive ? "translate-x-5" : ""}`} />
            </span>
          </button>
        )}
      </div>

      {!hasIngredients ? (
        <div className="w-full max-w-3xl mt-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-8 flex flex-col items-center gap-2 animate-fade-slide-in">
          <span className="text-4xl">🥄</span>
          <p className="text-gray-600 dark:text-gray-400 text-sm">No ingredients listed for this recipe.</p>
        </div>
      ) : (
        <table
          className="w-full max-w-3xl border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm bg-white dark:bg-gray-800 animate-fade-slide-in"
          style={{ animationDelay: "0ms" }}
        >
          <thead>
            <tr className="bg-gray-200 dark:bg-gray-700 text-sm">
              <th className="px-2 py-2 border dark:border-gray-600 text-left dark:text-gray-200">Image</th>
              <th className="px-2 py-2 border dark:border-gray-600 text-left dark:text-gray-200">Ingredients</th>
              <th className="px-2 py-2 border dark:border-gray-600 text-center dark:text-gray-200">Qty</th>
            </tr>
          </thead>
          <tbody>
            {[...recipe.ingredients]
              .sort((a, b) => Number(b.quantity) - Number(a.quantity))
              .map((ing, i) => (
                <IngredientRow
                  key={ing.item}
                  ingredient={ing}
                  value={qtyInputs[ing.item]}
                  unit={ing.unit}
                  hasPrice={!missingCosts.includes(ing.item?.trim())}
                  price={getPrice(ing.item, Number(qtyInputs[ing.item]), ing.unit)}
                  onChange={(v) => onQtyChange(ing.item, v)}
                  onBlur={() => onQtyBlur(ing.item)}
                  onOpenRecipe={onOpenRecipe}
                  onImage={onImage}
                  allRecipes={allRecipes}
                  knownImages={knownImages}
                  animationDelay={Math.min(i, 6) * 10}
                />
              ))}
          </tbody>
          <tr className="odd:bg-white even:bg-gray-50 dark:odd:bg-gray-800 dark:even:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
            <td className="border dark:border-gray-600 px-2 py-2" />
            <td className="border dark:border-gray-600 px-2 py-2 text-right dark:text-gray-200">TOTAL</td>
            <td className="border dark:border-gray-600 px-2 py-2">
              <div className="flex flex-col items-end gap-[2px]">
                <span className="text-sm dark:text-gray-200">{totalQty.toLocaleString()} g</span>
                <span className="text-[13px] text-green-700 dark:text-green-400">${totalPrice.toFixed(2)}</span>
              </div>
            </td>
          </tr>
        </table>
      )}

      {missingCosts.length > 0 && (
        <p className="w-full max-w-3xl mt-2 px-3 py-2 rounded-lg text-[13px] text-amber-800 bg-amber-50 border border-amber-200 dark:text-amber-300 dark:bg-amber-900/20 dark:border-amber-800">
          Cost is incomplete. No usable price for: {missingCosts.join(", ")}
        </p>
      )}

      {recipe.method && (
        <div
          className="w-full max-w-3xl mt-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm p-4 animate-fade-slide-in"
          style={{ animationDelay: "0ms" }}
        >
          <h3 className="text-lg font-semibold mb-2 dark:text-gray-100">Method</h3>
          <p className="text-base text-gray-800 dark:text-gray-200 whitespace-pre-line">{recipe.method}</p>
        </div>
      )}
    </>
  );
}
