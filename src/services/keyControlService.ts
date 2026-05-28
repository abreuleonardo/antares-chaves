import { Key, Responsible, Movement } from "../types";

// Key Control Service Layer
// Decoupled from the storage engine. Currently implemented using localStorage.
// You can seamlessly swap these Promise-based methods to communicate with your
// favorite backend DB provider (e.g. Supabase, Firebase, Custom REST Node.js API, etc.)
// directly here, without touching any UI component!

const KEYS_STORAGE_KEY = "antares_keys_data";
const RESP_STORAGE_KEY = "antares_responsibles_data";
const MOV_STORAGE_KEY = "antares_movements_data";

// Initial set of keys specified in the prompt
const INITIAL_KEYS: Key[] = [
  { id: "k-1", name: "Sala Google", isAvailable: true },
  { id: "k-2", name: "Auditório", isAvailable: true },
  { id: "k-3", name: "Sala Steam (Dia Lab)", isAvailable: true },
  { id: "k-4", name: "MiniMundo", isAvailable: true },
  { id: "k-5", name: "DES (Departamento de Saúde)", isAvailable: true },
  { id: "k-6", name: "Sala Gourmet", isAvailable: true },
  { id: "k-7", name: "Sala de Dança", isAvailable: true },
  { id: "k-8", name: "Biblioteca", isAvailable: true },
];

// Initial set of users/responsibles for quick selection
const INITIAL_RESPONSIBLES: Responsible[] = [];

/**
 * Helper to simulate a network delay for realistic visual feedback in the UI
 */
const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Initialize storage with default data if it doesn't exist
 */
function initStorage() {
  if (!localStorage.getItem(KEYS_STORAGE_KEY)) {
    localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(INITIAL_KEYS));
  }
  
  // Clear predefined teachers if they exist in localStorage so the user gets a clean list
  const existingRespsStr = localStorage.getItem(RESP_STORAGE_KEY);
  if (existingRespsStr) {
    try {
      const existingResps = JSON.parse(existingRespsStr) as Responsible[];
      const cleaned = existingResps.filter(r => 
        !["Alessandro Silva", "Beatriz Costa", "Carlos Eduardo", "Daniela Souza", "Fabiana Meira", "Gabriel Santos", "Roberto Matos"].includes(r.name) &&
        !["r-1", "r-2", "r-3", "r-4", "r-5", "r-6", "r-7"].includes(r.id)
      );
      localStorage.setItem(RESP_STORAGE_KEY, JSON.stringify(cleaned));
    } catch (e) {
      localStorage.setItem(RESP_STORAGE_KEY, JSON.stringify([]));
    }
  } else {
    localStorage.setItem(RESP_STORAGE_KEY, JSON.stringify([]));
  }

  if (!localStorage.getItem(MOV_STORAGE_KEY)) {
    localStorage.setItem(MOV_STORAGE_KEY, JSON.stringify([]));
  }
}

// Ensure storage is initialized
initStorage();

/**
 * Helper to get parsed items from storage
 */
function getStorageItem<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

/**
 * Helper to set stringified items to storage
 */
function setStorageItem<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ==========================================
// 🗝️ KEYS / ESPAÇOS - SERVICE METHODS
// ==========================================

export async function getKeys(): Promise<Key[]> {
  await delay();
  return getStorageItem<Key>(KEYS_STORAGE_KEY);
}

export async function createKey(name: string): Promise<Key> {
  await delay();
  const keys = getStorageItem<Key>(KEYS_STORAGE_KEY);
  const newKey: Key = {
    id: `k-${Date.now()}`,
    name: name.trim(),
    isAvailable: true,
  };
  keys.push(newKey);
  setStorageItem(KEYS_STORAGE_KEY, keys);
  return newKey;
}

export async function updateKey(id: string, name: string): Promise<Key> {
  await delay();
  const keys = getStorageItem<Key>(KEYS_STORAGE_KEY);
  const index = keys.findIndex((k) => k.id === id);
  if (index === -1) {
    throw new Error("Chave não encontrada.");
  }
  keys[index].name = name.trim();
  setStorageItem(KEYS_STORAGE_KEY, keys);
  return keys[index];
}

export async function deleteKey(id: string): Promise<boolean> {
  await delay();
  const keys = getStorageItem<Key>(KEYS_STORAGE_KEY);
  const filteredKeys = keys.filter((k) => k.id !== id);
  if (keys.length === filteredKeys.length) {
    throw new Error("Chave não encontrada.");
  }
  setStorageItem(KEYS_STORAGE_KEY, filteredKeys);
  return true;
}

// ==========================================
// 👤 RESPONSÍVEIS - SERVICE METHODS
// ==========================================

export async function getResponsibles(): Promise<Responsible[]> {
  await delay();
  const list = getStorageItem<Responsible>(RESP_STORAGE_KEY);
  // Sort alphabetically by name
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export async function createResponsible(
  name: string,
  role?: string,
  phone?: string
): Promise<Responsible> {
  await delay();
  const list = getStorageItem<Responsible>(RESP_STORAGE_KEY);
  const newResp: Responsible = {
    id: `r-${Date.now()}`,
    name: name.trim(),
    role: role?.trim() || "Outro",
    phone: phone?.trim(),
  };
  list.push(newResp);
  setStorageItem(RESP_STORAGE_KEY, list);
  return newResp;
}

export async function updateResponsible(
  id: string,
  name: string,
  role?: string,
  phone?: string
): Promise<Responsible> {
  await delay();
  const list = getStorageItem<Responsible>(RESP_STORAGE_KEY);
  const index = list.findIndex((r) => r.id === id);
  if (index === -1) {
    throw new Error("Responsável não cadastrado.");
  }
  list[index] = {
    ...list[index],
    name: name.trim(),
    role: role?.trim() || "Outro",
    phone: phone?.trim(),
  };
  setStorageItem(RESP_STORAGE_KEY, list);
  return list[index];
}

export async function deleteResponsible(id: string): Promise<boolean> {
  await delay();
  const list = getStorageItem<Responsible>(RESP_STORAGE_KEY);
  const filteredList = list.filter((r) => r.id !== id);
  if (list.length === filteredList.length) {
    throw new Error("Responsável não encontrado.");
  }
  setStorageItem(RESP_STORAGE_KEY, filteredList);
  return true;
}

// ==========================================
// 🔄 WITHDRAWAL & RETURN (MOVEMENTS) METHODS
// ==========================================

export async function getMovements(): Promise<Movement[]> {
  await delay();
  const list = getStorageItem<Movement>(MOV_STORAGE_KEY);
  // Default to sorted by newest withdrawal date
  return list.sort((a, b) => new Date(b.withdrawnAt).getTime() - new Date(a.withdrawnAt).getTime());
}

/**
 * Withdraws a key for a responsible person.
 * Set status of key to "Em Uso".
 * Emits error if already withdrawn or not found.
 */
export async function createWithdrawal(
  keyId: string,
  responsibleId: string,
  customWithdrawnAt?: string
): Promise<Movement> {
  await delay();
  const keys = getStorageItem<Key>(KEYS_STORAGE_KEY);
  const responsibles = getStorageItem<Responsible>(RESP_STORAGE_KEY);
  const movements = getStorageItem<Movement>(MOV_STORAGE_KEY);

  const keyIndex = keys.findIndex((k) => k.id === keyId);
  if (keyIndex === -1) {
    throw new Error("A chave selecionada não existe.");
  }
  if (!keys[keyIndex].isAvailable) {
    throw new Error(`A chave '${keys[keyIndex].name}' já se encontra em uso.`);
  }

  const responsible = responsibles.find((r) => r.id === responsibleId);
  if (!responsible) {
    throw new Error("Responsável não cadastrado no sistema.");
  }

  const withdrawnTime = customWithdrawnAt || new Date().toISOString();

  // Create Movement log
  const newMovement: Movement = {
    id: `m-${Date.now()}`,
    keyId: keyId,
    keyName: keys[keyIndex].name,
    responsibleId: responsibleId,
    responsibleName: responsible.name,
    withdrawnAt: withdrawnTime,
  };

  // Update original Key
  keys[keyIndex].isAvailable = false;
  keys[keyIndex].currentResponsibleId = responsibleId;
  keys[keyIndex].currentResponsibleName = responsible.name;
  keys[keyIndex].withdrawnAt = withdrawnTime;

  // Save changes
  movements.push(newMovement);
  setStorageItem(KEYS_STORAGE_KEY, keys);
  setStorageItem(MOV_STORAGE_KEY, movements);

  return newMovement;
}

/**
 * Returns a key.
 * Sets key as available and updates returnedAt in the movements log.
 */
export async function returnKey(keyId: string, customReturnedAt?: string): Promise<boolean> {
  await delay();
  const keys = getStorageItem<Key>(KEYS_STORAGE_KEY);
  const movements = getStorageItem<Movement>(MOV_STORAGE_KEY);

  const keyIndex = keys.findIndex((k) => k.id === keyId);
  if (keyIndex === -1) {
    throw new Error("A chave selecionada não existe.");
  }
  if (keys[keyIndex].isAvailable) {
    throw new Error("Esta chave já está marcada como Disponível.");
  }

  const returnTime = customReturnedAt || new Date().toISOString();

  // Find the active movement log for this key (where returnedAt is undefined)
  const movementIndex = movements.findIndex((m) => m.keyId === keyId && !m.returnedAt);
  if (movementIndex !== -1) {
    movements[movementIndex].returnedAt = returnTime;
  } else {
    // Fallback: update latest movement even if somehow marked as already returned
    const lastMovementIndex = movements.findIndex((m) => m.keyId === keyId);
    if (lastMovementIndex !== -1) {
      movements[lastMovementIndex].returnedAt = returnTime;
    }
  }

  // Clear tracking details from the key itself
  keys[keyIndex].isAvailable = true;
  keys[keyIndex].currentResponsibleId = undefined;
  keys[keyIndex].currentResponsibleName = undefined;
  keys[keyIndex].withdrawnAt = undefined;

  // Save changes
  setStorageItem(KEYS_STORAGE_KEY, keys);
  setStorageItem(MOV_STORAGE_KEY, movements);

  return true;
}

/**
 * Resets the entire store to its original, fresh initial state.
 * Useful for debugging or clean startup.
 */
export async function resetDatabase(): Promise<boolean> {
  await delay();
  localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(INITIAL_KEYS));
  localStorage.setItem(RESP_STORAGE_KEY, JSON.stringify(INITIAL_RESPONSIBLES));
  localStorage.setItem(MOV_STORAGE_KEY, JSON.stringify([]));
  return true;
}
