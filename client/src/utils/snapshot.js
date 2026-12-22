// Last known server data, kept on the device so the app can draw straight away
// on the next open while the server is still answering. Never the source of
// truth: every open still refetches and replaces it.
const PREFIX = "sgo-snapshot-v1:";

export function readSnapshot(name) {
  try {
    const data = JSON.parse(localStorage.getItem(PREFIX + name));
    return Array.isArray(data) && data.length > 0 ? data : null;
  } catch {
    return null;
  }
}

export function writeSnapshot(name, data) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(data));
  } catch {
    // storage full or unavailable — the next open just waits for the server
  }
}
