import ImageWithLoader from "./ImageWithLoader";
import { resolveLinkedRecipe } from "../utils/recipeResolver";

export default function IngredientRow({
  ingredient,
  value,
  unit,
  price,
  onChange,
  onBlur,
  onOpenRecipe,
  onImage,
  allRecipes = [],
  knownImages = {},
  animationDelay = 0,
}) {
  const linked = resolveLinkedRecipe(ingredient.item, allRecipes);
  const image = ingredient.image || knownImages[ingredient.item?.toLowerCase().trim()] || "";

  return (
    <tr
      className="animate-fade-slide-in"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <td className="border dark:border-gray-600 px-2">
        <ImageWithLoader
          src={image}
          alt={ingredient.item}
          wrapperClass="w-12 h-12 cursor-pointer"
          imgClass="w-12 h-12 object-cover"
          onClick={image ? () => onImage(image) : undefined}
        />
      </td>

      <td className="border dark:border-gray-600 px-2 dark:text-gray-200">
        {linked ? (
          <button
            className="text-blue-600 dark:text-blue-400 text-start underline transition-all duration-150 active:scale-95 active:text-blue-400"
            onClick={() => onOpenRecipe(linked)}
          >
            {ingredient.item}
          </button>
        ) : (
          ingredient.item
        )}
      </td>

      <td className="px-3 py-2 border dark:border-gray-600 text-right align-middle">
        <div className="flex flex-col items-end gap-[2px]">
          <div className="flex items-center gap-1">
            <input
              className="border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 w-14 px-1 py-[2px]
                   text-sm text-center rounded focus:ring-1 focus:ring-green-400"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onBlur={onBlur}
            />
            <span className="text-xs text-gray-500 dark:text-gray-400">{unit}</span>
          </div>

          <span
            className={`text-[11px] ${
              price > 0 ? "text-green-700 dark:text-green-400" : "text-gray-400 dark:text-gray-500"
            }`}
          >
            ${price.toFixed(2)}
          </span>
        </div>
      </td>
    </tr>
  );
}
