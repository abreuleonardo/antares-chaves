/**
 * Types and interfaces for the Antares Key Control System.
 */

export interface Key {
  id: string;
  name: string;
  isAvailable: boolean;
  currentResponsibleId?: string; // ID of the person with the key (if in use)
  currentResponsibleName?: string; // Cache the name for quick access
  withdrawnAt?: string; // ISO string when key was taken
}

export interface Responsible {
  id: string;
  name: string;
  role?: string; // e.g., "Professor", "Funcionário"
  phone?: string;
}

export interface Movement {
  id: string;
  keyId: string;
  keyName: string;
  responsibleId: string;
  responsibleName: string;
  withdrawnAt: string; // ISO string
  returnedAt?: string; // ISO string, undefined if not returned yet
}
