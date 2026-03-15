// src/services/storage.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Contact } from "../types/contact";

const KEY = "@birthday_tracker:contacts";

export const StorageService = {
  async load(): Promise<Contact[]> {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  },

  async save(contacts: Contact[]): Promise<void> {
    await AsyncStorage.setItem(KEY, JSON.stringify(contacts));
  },
};
