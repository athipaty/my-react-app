import { useState, useEffect, useRef } from "react";
import monthlyStockSeed from "../monthlyStock";

const UNITS = ["PKT", "KG", "CTN", "BOX", "BTL", "TIN", "TUB", "ROLL", "PC", "TRAY", "EA", "DRUM", "PCS", "g", "kg", "L", "ml"];

const SUPPLIER_ORDER = monthlyStockSeed.map((g) => g.supplier);

function QtyEditor({ item, onSave }) {
  const [value, setValue] = useState(String(item.qty || ""));
  const [unit, setUnit] = useState(item.unit || "");
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const commit = () =>
    onSave({ supplier: item.supplier, name: item.name, unit, qty: Number(value) || 0 });

  return (
    <div className="flex items-center gap-1 shrink-0">
      <input
        ref={inputRef}
        type="number"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") onSave(null); }}
        className="w-16 text-base border border-green-400 dark:bg-gray-700 dark:text-gray-100 rounded px-1.5 py-0.5 text-center focus:outline-none"
      />
      <select
        value={unit}
        onChange={(e) => setUnit(e.target.value)}
        className="text-xs border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded px-1 py-0.5 focus:outline-none"
      >
        {UNITS.map((u) => <option key={u}>{u}</option>)}
      </select>
      <button onClick={commit} aria-label="Save" className="text-xl leading-none text-green-700 dark:text-green-400 font-semibold px-2 py-1">✓</button>
    </div>
  );
}

export default function MonthlyStockList({ items = [], onSaveItem, onCountStock, countedByName = {} }) {
  const [editingKey, setEditingKey] = useState(null);
  const [query, setQuery] = useState("");

  const lcQuery = query.toLowerCase().trim();

  const groups = SUPPLIER_ORDER.map((supplier) => ({
    supplier,
    items: items
      .filter((it) => it.supplier === supplier)
      .filter((it) => (lcQuery ? it.name.toLowerCase().includes(lcQuery) : true)),
  })).filter((g) => g.items.length > 0);

  const handleSave = async (draft) => {
    setEditingKey(null);
    if (!draft || !onSaveItem) return;
    await onSaveItem(draft);
  };

  return (
    <div className="animate-fade-slide-in">
      {onCountStock && (
        <button
          onClick={onCountStock}
          className="w-full mb-3 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white font-semibold text-base h-12 rounded-lg transition-colors"
        >
          📦 Count Stock
        </button>
      )}

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search monthly stock..."
        className="w-full mb-3 border border-gray-200 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 rounded-lg px-3 h-11 text-base focus:outline-none focus:ring-1 focus:ring-green-400"
      />

      {groups.length === 0 && (
        <p className="text-center text-gray-600 dark:text-gray-400 text-sm py-16">
          {query ? `No items found for "${query}"` : "Loading monthly stock..."}
        </p>
      )}

      {groups.map((group) => (
        <div key={group.supplier} className="mb-4">
          <div className="mb-2 px-1">
            <span className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wide">{group.supplier}</span>
            <span className="ml-2 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 font-bold px-1.5 py-0.5 rounded-full">{group.items.length}</span>
          </div>
          <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-800 rounded-xl overflow-hidden">
            {group.items.map((item, j) => {
              const key = `${item.supplier}::${item.name}`;
              const isEditing = editingKey === key;
              const counted = countedByName[item.name.toLowerCase().trim()];
              const countedTotal = counted?.reduce((sum, c) => sum + c.qty, 0);
              const countedUnit = counted?.[0]?.unit;
              const hasOrderQty = item.qty > 0;
              const hasCountedQty = !hasOrderQty && countedTotal > 0;
              return (
                <div key={key} className={`flex items-center gap-3 px-3 py-2 ${j !== 0 ? "border-t border-gray-50 dark:border-gray-700" : ""}`}>
                  <div className="flex-1 min-w-0">
                    <span className="text-[15px] text-gray-800 dark:text-gray-200">{item.name}</span>
                    <p className="text-[13px] text-gray-600 dark:text-gray-400">{item.unit}</p>
                  </div>

                  {isEditing ? (
                    <QtyEditor item={item} onSave={handleSave} />
                  ) : (
                    <button
                      onClick={() => setEditingKey(key)}
                      title={hasCountedQty ? "From Count Stock — tap to set an order qty" : undefined}
                      className={`shrink-0 text-sm font-medium px-2.5 py-1 rounded-lg border border-dashed transition-colors min-w-[52px] text-center ${
                        hasCountedQty
                          ? "border-green-300 dark:border-green-700 text-green-600 dark:text-green-400 hover:border-green-500"
                          : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-green-400 hover:text-green-600 dark:hover:text-green-400"
                      }`}
                    >
                      {hasOrderQty ? `${item.qty} ${item.unit}` : hasCountedQty ? `${countedTotal} ${countedUnit}` : "Add qty"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
