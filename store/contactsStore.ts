// src/store/contactsStore.ts
import { create } from "zustand";
import { Contact } from "../types/contact";
import { ContactEvent } from "@/types/event";
import { StorageService } from "@/setvices/storage";
import { generateId, generateAvatarColor } from "../utils/helpers";

interface ContactsState {
  contacts: Contact[];
  isLoaded: boolean;

  // Actions
  loadContacts: () => Promise<void>;
  addContact: (
    data: Omit<Contact, "id" | "avatarColor" | "createdAt" | "updatedAt">,
  ) => Promise<Contact>;
  updateContact: (
    id: string,
    patch: Partial<Omit<Contact, "id">>,
  ) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  addEvent: (
    contactId: string,
    event: Omit<ContactEvent, "id">,
  ) => Promise<void>;
  updateEvent: (
    contactId: string,
    eventId: string,
    patch: Partial<ContactEvent>,
  ) => Promise<void>;
  deleteEvent: (contactId: string, eventId: string) => Promise<void>;
}

export const useContactsStore = create<ContactsState>((set, get) => ({
  contacts: [],
  isLoaded: false,

  loadContacts: async () => {
    const contacts = await StorageService.load();
    set({ contacts, isLoaded: true });
  },

  addContact: async (data) => {
    const now = new Date().toISOString();
    const newContact: Contact = {
      ...data,
      id: generateId(),
      avatarColor: generateAvatarColor(),
      events: data.events.map((e) => ({ ...e, id: generateId() })),
      createdAt: now,
      updatedAt: now,
    };
    const contacts = [...get().contacts, newContact];
    set({ contacts });
    await StorageService.save(contacts);
    return newContact;
  },

  updateContact: async (id, patch) => {
    const contacts = get().contacts.map((c) =>
      c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c,
    );
    set({ contacts });
    await StorageService.save(contacts);
  },

  deleteContact: async (id) => {
    const contacts = get().contacts.filter((c) => c.id !== id);
    set({ contacts });
    await StorageService.save(contacts);
  },

  addEvent: async (contactId, eventData) => {
    const newEvent: ContactEvent = { ...eventData, id: generateId() };
    await get().updateContact(contactId, {
      events: [
        ...get().contacts.find((c) => c.id === contactId)!.events,
        newEvent,
      ],
    });
  },

  updateEvent: async (contactId, eventId, patch) => {
    const contact = get().contacts.find((c) => c.id === contactId)!;
    const events = contact.events.map((e) =>
      e.id === eventId ? { ...e, ...patch } : e,
    );
    await get().updateContact(contactId, { events });
  },

  deleteEvent: async (contactId, eventId) => {
    const contact = get().contacts.find((c) => c.id === contactId)!;
    const events = contact.events.filter((e) => e.id !== eventId);
    await get().updateContact(contactId, { events });
  },
}));
