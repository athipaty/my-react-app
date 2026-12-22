import { shrinkImage } from "./utils/shrinkImage";

const BASE =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://center-kitchen-backend.onrender.com"
    : "http://localhost:5000");

async function request(method, path, body) {
  const isForm = body instanceof FormData;
  const res = await fetch(BASE + path, {
    method,
    headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined || isForm ? body : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    const err = new Error(`Request failed with status code ${res.status}`);
    err.response = { status: res.status, data };
    throw err;
  }
  return { data };
}

const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  put: (path, body) => request("PUT", path, body),
  delete: (path) => request("DELETE", path),
};

export async function fetchRecipes() {
  const { data } = await api.get("/api/recipes");
  return data;
}

export async function seedRecipes(recipes) {
  const { data } = await api.post("/api/recipes/seed", recipes);
  return data;
}

export async function createRecipe(recipe) {
  const { data } = await api.post("/api/recipes", recipe);
  return data;
}

export async function updateRecipe(id, recipe) {
  const { data } = await api.put(`/api/recipes/${id}`, recipe);
  return data;
}

export async function fetchIngredients() {
  const { data } = await api.get("/api/ingredients");
  return data;
}

export async function saveIngredient(ingredient) {
  const { data } = await api.post("/api/ingredients", ingredient);
  return data;
}

export async function fetchInventoryFilter() {
  const { data } = await api.get("/api/inventory-filter");
  return data;
}

export async function saveInventoryFilter(excluded) {
  const { data } = await api.put("/api/inventory-filter", { excluded });
  return data;
}

export async function fetchMonthlyStock() {
  const { data } = await api.get("/api/monthly-stock");
  return data;
}

export async function seedMonthlyStock(groups) {
  const { data } = await api.post("/api/monthly-stock/seed", groups);
  return data;
}

export async function saveMonthlyStockItem(item) {
  const { data } = await api.post("/api/monthly-stock", item);
  return data;
}

export async function fetchLocationStock() {
  const { data } = await api.get("/api/location-stock");
  return data;
}

export async function saveLocationStockItem(item) {
  const { data } = await api.post("/api/location-stock", item);
  return data;
}

export async function deleteLocationStockItem(id) {
  const { data } = await api.delete(`/api/location-stock/${id}`);
  return data;
}

export async function reorderLocationStock(location, ids) {
  const { data } = await api.put("/api/location-stock/reorder", { location, ids });
  return data;
}

export async function logVisit() {
  const { data } = await api.post("/api/visits");
  return data;
}

export async function fetchVisitStats() {
  const { data } = await api.get("/api/visits");
  return data;
}

export async function uploadImage(file) {
  const form = new FormData();
  form.append("image", await shrinkImage(file));
  const { data } = await api.post("/api/recipes/upload-image", form);
  return data.url;
}
