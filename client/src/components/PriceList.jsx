import { useMemo, useState } from "react";
import productSeed from "../productPrice";
import { resolveProduct } from "../utils/costCalculator";
import ImageWithLoader from "./ImageWithLoader";

export default function PriceList({ names = [], overrides = {}, knownImages = {}, recipes = [], onEditItem, onOpenRecipe }) {
  const [query, setQuery] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const lcQuery = query.toLowerCase().trim();

  const allNames = useMemo(
    () =>
      Array.from(new Set([...names, ...productSeed.map((p) => p.name)])).sort((a, b) =>
        a.localeCompare(b)
      ),
    [names]
  );

  const recipesByIngredient = useMemo(() => {
    const index = new Map();
    recipes.forEach((r) => {
      const keys = new Set(r.ingredients?.map((ing) => ing.item?.toLowerCase().trim()));
      keys.forEach((key) => {
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(r);
      });
    });
    return index;
  }, [recipes]);

  const allRows = allNames
    .filter((n) => (lcQuery ? n.toLowerCase().includes(lcQuery) : true))
    .map((name) => {
      const key = name.toLowerCase().trim();
      const override = overrides[key];
      const product = resolveProduct(name, overrides) ?? override; // same price the recipe costs use
      const price = product?.price ?? 0;
      const weightValue = product?.weight?.value ?? 0;
      const weightUnit = product?.weight?.unit ?? "g";
      const image = override?.image ?? knownImages[key] ?? "";
      const usedIn = recipesByIngredient.get(key) ?? [];
      return { name, price, weight: { value: weightValue, unit: weightUnit }, image, usedIn };
    });

  // water is free, and items that are recipes themselves get their cost from that recipe
  const madeInHouse = new Set(["water", ...recipes.map((r) => r.name.toLowerCase().trim())]);
  const isMissing = (row) => row.usedIn.length > 0 && !(row.price > 0) && !madeInHouse.has(row.name.toLowerCase().trim());
  const missingCount = allRows.filter(isMissing).length;
  const rows = missingOnly ? allRows.filter(isMissing) : allRows;

  return (
    <div className="animate-fade-slide-in">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search ingredients..."
        className="w-full mb-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 h-11 text-base focus:outline-none focus:ring-1 focus:ring-green-400"
      />

      <div className="flex gap-2 mb-3">
        {[
          { value: false, label: "All" },
          { value: true, label: `Needs price (${missingCount})` },
        ].map((opt) => (
          <button
            key={opt.label}
            onClick={() => setMissingOnly(opt.value)}
            aria-pressed={missingOnly === opt.value}
            className={`flex-1 h-11 rounded-lg text-sm font-semibold border ${
              missingOnly === opt.value
                ? "bg-green-100 text-green-700 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700"
                : "bg-white text-gray-600 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {rows.length === 0 && (
        <p className="text-center text-gray-600 dark:text-gray-400 text-sm py-16">
          {query ? `No ingredients found for "${query}"` : "Every ingredient has a price."}
        </p>
      )}

      <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-800 rounded-xl overflow-hidden">
        {rows.map((item, i) => (
          <div
            key={item.name}
            className={`flex items-center gap-3 px-3 py-2.5 ${
              i !== 0 ? "border-t border-gray-50 dark:border-gray-700" : ""
            }`}
          >
            <button
              onClick={() => onEditItem(item)}
              className="flex items-center gap-3 flex-1 min-w-0 text-left hover:opacity-80 transition-opacity"
            >
              {item.image ? (
                <ImageWithLoader
                  src={item.image}
                  alt={item.name}
                  wrapperClass="w-10 h-10 shrink-0"
                  imgClass="w-10 h-10 object-cover"
                  rounded="rounded-lg"
                />
              ) : (
                <div className="w-10 h-10 shrink-0 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-300 dark:text-gray-600 text-xs">
                  —
                </div>
              )}
              <div className="flex-1 min-w-0">
                <span className="text-[15px] text-gray-800 dark:text-gray-200">{item.name}</span>
                <p className="text-[13px] text-gray-600 dark:text-gray-400">
                  {item.weight.value > 0 ? `${item.weight.value} ${item.weight.unit} / pack` : "no package size set"}
                </p>
                {item.usedIn.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {item.usedIn.map((r) => (
                      <span
                        key={r._id || r.name}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenRecipe?.(r);
                        }}
                        className="text-xs text-blue-700 dark:text-blue-400 underline px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-900/20 cursor-pointer"
                      >
                        {r.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </button>
            <span
              className={`shrink-0 text-sm font-medium px-2.5 py-1 rounded-lg border border-dashed ${
                item.price > 0
                  ? "border-green-300 dark:border-green-700 text-green-600 dark:text-green-400"
                  : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400"
              }`}
            >
              {item.price > 0 ? `$${item.price}` : "Add price"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
