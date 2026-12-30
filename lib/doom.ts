import { packages } from "./shell";

const url = "/doom/doom-0.1.0.wasm";
const store = "terminal-packages";
const openStore = () => (typeof caches === "undefined" ? undefined : caches.open(store).catch(() => undefined));

/** Downloads the game and keeps it, reporting the bytes received so far. */
export async function installDoom(onProgress: (bytes: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`Download failed: ${response.status}`);
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length;
    onProgress(bytes);
  }
  if (bytes !== packages.doom.bytes) throw new Error("The download is incomplete");
  const wasm = new Uint8Array(await new Blob(chunks).arrayBuffer());
  await (await openStore())?.put(url, new Response(wasm, { headers: { "Content-Type": "application/wasm" } })).catch(() => {});
  return wasm;
}

export async function loadDoom(): Promise<BufferSource> {
  const kept = await (await openStore())?.match(url);
  return kept ? kept.arrayBuffer() : installDoom(() => {});
}

export async function removeDoom() {
  await (await openStore())?.delete(url);
  for (const key of Object.keys(localStorage)) if (key.startsWith("doom-save-")) localStorage.removeItem(key);
}
