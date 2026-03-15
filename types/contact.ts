import type { ContactEvent } from "./event";

export interface Contact {
  id: string;
  name: string;
  avatarColor: string; // hex, генерируется при создании
  events: ContactEvent[];
  notes?: string;
  createdAt: string; // ISO string
  updatedAt: string;
}
