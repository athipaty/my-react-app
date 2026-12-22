import { useState, useRef } from "react";
import { uploadImage } from "../api";

const UNITS = ["g", "ml", "kg", "L", "pack", "piece"];

export default function IngredientEditModal({ ingredient, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    name: ingredient.name,
    price: String(ingredient.price ?? 0),
    weight: { value: String(ingredient.weight?.value ?? 0), unit: ingredient.weight?.unit ?? "g" },
    image: ingredient.image ?? "",
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const imgRef = useRef(null);

  const busy = uploading || saving;

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setDraft((d) => ({ ...d, image: url }));
    } catch (err) {
      alert(`Upload failed: ${err?.response?.data?.error || err.message}`);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        ...draft,
        price: Number(draft.price) || 0,
        weight: { ...draft.weight, value: Number(draft.weight.value) || 0 },
      });
    } catch {
      alert("Failed to save. Please try again.");
      setSaving(false);
    }
  };

  const btnLabel = saving ? "Saving..." : uploading ? "Uploading..." : "Save";

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-t-2xl w-full max-w-md p-5 pb-10 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={onCancel} disabled={busy} className="text-sm font-semibold text-gray-700 dark:text-gray-300 px-3 h-11 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-40">
            Cancel
          </button>
          <span className="font-semibold text-gray-800 dark:text-gray-100 text-sm truncate mx-3">{draft.name}</span>
          <button onClick={handleSave} disabled={busy} className="text-sm font-semibold bg-green-700 text-white px-4 h-11 rounded-lg disabled:opacity-50">
            {btnLabel}
          </button>
        </div>

        {/* Image */}
        <div
          className="relative mb-4 cursor-pointer group"
          onClick={() => !busy && imgRef.current?.click()}
        >
          {draft.image ? (
            <img src={draft.image} alt={draft.name} className="w-full h-56 object-contain bg-gray-50 dark:bg-gray-900 rounded-xl" />
          ) : (
            <div className="w-full h-56 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-400 text-sm">
              No image
            </div>
          )}
          <div className="absolute inset-0 bg-black/30 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <span className="text-white text-sm font-medium">📷 Change Image</span>
          </div>
          <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
        </div>

        {/* Price & package */}
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-[13px] text-gray-600 dark:text-gray-400 mb-1 block">Price ($)</label>
            <input
              type="number"
              value={draft.price}
              onChange={(e) => setDraft((d) => ({ ...d, price: e.target.value }))}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 h-11 text-base focus:outline-none focus:ring-1 focus:ring-green-400"
            />
          </div>
          <div className="flex-1">
            <label className="text-[13px] text-gray-600 dark:text-gray-400 mb-1 block">Package size</label>
            <input
              type="number"
              value={draft.weight.value}
              onChange={(e) => setDraft((d) => ({ ...d, weight: { ...d.weight, value: e.target.value } }))}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-3 h-11 text-base focus:outline-none focus:ring-1 focus:ring-green-400"
            />
          </div>
          <div className="w-20">
            <label className="text-[13px] text-gray-600 dark:text-gray-400 mb-1 block">Unit</label>
            <select
              value={draft.weight.unit}
              onChange={(e) => setDraft((d) => ({ ...d, weight: { ...d.weight, unit: e.target.value } }))}
              className="w-full border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-lg px-2 h-11 text-base focus:outline-none focus:ring-1 focus:ring-green-400"
            >
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
