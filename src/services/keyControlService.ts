import {
  collection, doc, getDocs, addDoc, updateDoc,
  deleteDoc, query, where, orderBy, Timestamp, onSnapshot
} from "firebase/firestore";
import { db } from "../firebase";
import { Key, Responsible, Movement } from "../types";

// ==========================================
// 🗝️ CHAVES
// ==========================================

export async function getKeys(): Promise<Key[]> {
  const snapshot = await getDocs(collection(db, "keys"));
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Key));
}

export function listenKeys(callback: (keys: Key[]) => void) {
  return onSnapshot(collection(db, "keys"), (snapshot) => {
    const keys = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Key));
    callback(keys);
  });
}

export async function createKey(name: string): Promise<Key> {
  const docRef = await addDoc(collection(db, "keys"), {
    name: name.trim(),
    isAvailable: true,
  });
  return { id: docRef.id, name: name.trim(), isAvailable: true };
}

export async function updateKey(id: string, name: string): Promise<void> {
  await updateDoc(doc(db, "keys", id), { name: name.trim() });
}

export async function deleteKey(id: string): Promise<void> {
  await deleteDoc(doc(db, "keys", id));
}

// ==========================================
// 👤 RESPONSÁVEIS
// ==========================================

export async function getResponsibles(): Promise<Responsible[]> {
  const snapshot = await getDocs(collection(db, "responsibles"));
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() } as Responsible))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function listenResponsibles(callback: (list: Responsible[]) => void) {
  return onSnapshot(collection(db, "responsibles"), (snapshot) => {
    const list = snapshot.docs
      .map(d => ({ id: d.id, ...d.data() } as Responsible))
      .sort((a, b) => a.name.localeCompare(b.name));
    callback(list);
  });
}

export async function createResponsible(name: string, role?: string, phone?: string): Promise<Responsible> {
  const docRef = await addDoc(collection(db, "responsibles"), {
    name: name.trim(),
    role: role?.trim() || "Outro",
    phone: phone?.trim() || "",
  });
  return { id: docRef.id, name: name.trim(), role: role || "Outro", phone: phone };
}

export async function updateResponsible(id: string, name: string, role?: string, phone?: string): Promise<void> {
  await updateDoc(doc(db, "responsibles", id), {
    name: name.trim(),
    role: role?.trim() || "Outro",
    phone: phone?.trim() || "",
  });
}

export async function deleteResponsible(id: string): Promise<void> {
  await deleteDoc(doc(db, "responsibles", id));
}

// ==========================================
// 🔄 MOVIMENTOS (RETIRADA / DEVOLUÇÃO)
// ==========================================

export async function getMovements(): Promise<Movement[]> {
  const q = query(collection(db, "movements"), orderBy("withdrawnAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      withdrawnAt: data.withdrawnAt?.toDate?.().toISOString() || data.withdrawnAt,
      returnedAt: data.returnedAt?.toDate?.().toISOString() || data.returnedAt,
    } as Movement;
  });
}

export function listenMovements(callback: (movements: Movement[]) => void) {
  const q = query(collection(db, "movements"), orderBy("withdrawnAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const movements = snapshot.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        withdrawnAt: data.withdrawnAt?.toDate?.().toISOString() || data.withdrawnAt,
        returnedAt: data.returnedAt?.toDate?.().toISOString() || data.returnedAt,
      } as Movement;
    });
    callback(movements);
  });
}

export async function createWithdrawal(keyId: string, responsibleId: string): Promise<void> {
  const keyRef = doc(db, "keys", keyId);
  const keySnap = await getDocs(query(collection(db, "keys"), where("__name__", "==", keyId)));
  if (keySnap.empty) throw new Error("Chave não encontrada.");

  const keyData = keySnap.docs[0].data() as Key;
  if (!keyData.isAvailable) throw new Error(`A chave '${keyData.name}' já está em uso.`);

  const respSnap = await getDocs(query(collection(db, "responsibles"), where("__name__", "==", responsibleId)));
  if (respSnap.empty) throw new Error("Responsável não encontrado.");

  const respData = respSnap.docs[0].data() as Responsible;
  const now = Timestamp.now();

  await addDoc(collection(db, "movements"), {
    keyId,
    keyName: keyData.name,
    responsibleId,
    responsibleName: respData.name,
    withdrawnAt: now,
    returnedAt: null,
  });

  await updateDoc(keyRef, {
    isAvailable: false,
    currentResponsibleId: responsibleId,
    currentResponsibleName: respData.name,
    withdrawnAt: now,
  });
}

export async function returnKey(keyId: string): Promise<void> {
  const q = query(
    collection(db, "movements"),
    where("keyId", "==", keyId),
    where("returnedAt", "==", null)
  );
  const snapshot = await getDocs(q);

  if (!snapshot.empty) {
    await updateDoc(snapshot.docs[0].ref, { returnedAt: Timestamp.now() });
  }

  await updateDoc(doc(db, "keys", keyId), {
    isAvailable: true,
    currentResponsibleId: null,
    currentResponsibleName: null,
    withdrawnAt: null,
  });
}

export async function resetDatabase(): Promise<void> {
  const INITIAL_KEYS = [
    "Sala Google", "Auditório", "Sala Steam (Dia Lab)",
    "MiniMundo", "DES (Departamento de Saúde)",
    "Sala Gourmet", "Sala de Dança", "Biblioteca"
  ];

  for (const name of INITIAL_KEYS) {
    await addDoc(collection(db, "keys"), { name, isAvailable: true });
  }
}