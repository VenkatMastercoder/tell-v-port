import { create } from "zustand";

export const useLanguageStore = create((set) => ({
  language: "English", // Default language
  setLanguage: (language) => set({ language }),
}));
