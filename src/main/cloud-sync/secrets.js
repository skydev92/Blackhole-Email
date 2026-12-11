const boxes = new WeakMap();

export class SecretNotReady extends Error {
  constructor() {
    super("A saved sign-in or password changed while it was being synced.");
    this.name = "SecretNotReady";
  }
}

export const openSecrets = (db, { seal, unseal }) => void boxes.set(db, { seal, unseal, plain: new Map(), sealed: new Map() });
export const hasSecrets = (db) => boxes.has(db);

export function plainSecret(db, cipher) {
  if (!cipher) return "";
  const { plain } = boxes.get(db);
  if (!plain.has(cipher)) throw new SecretNotReady();
  return plain.get(cipher);
}

export function sealedSecret(db, text) {
  if (!text) return "";
  const cipher = boxes.get(db).sealed.get(text);
  if (!cipher) throw new SecretNotReady();
  return cipher;
}

export async function readySecrets(db, ciphers, texts) {
  const box = boxes.get(db);
  if (!box) return;
  const wanted = new Set(ciphers);
  for (const cipher of box.plain.keys()) if (!wanted.has(cipher)) box.plain.delete(cipher);
  box.sealed.clear();
  for (const cipher of wanted) {
    if (!cipher || (box.plain.get(cipher) ?? null) !== null) continue;
    try {
      box.plain.set(cipher, await box.unseal(cipher));
    } catch (err) {
      if (err?.name === "ProtectedStorageUnavailableError") throw err;
      box.plain.set(cipher, null);
    }
  }
  for (const text of texts) {
    if (!text || box.sealed.has(text)) continue;
    const cipher = await box.seal(text);
    box.sealed.set(text, cipher);
    box.plain.set(cipher, text);
  }
}
