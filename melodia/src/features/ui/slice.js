// ============================================================
// src/features/ui/slice.js
// Global UI state: dark mode, modals, etc.
// ============================================================

import { createSlice } from "@reduxjs/toolkit";
import { storage } from "../../utils";
import { STORAGE_KEYS } from "../../constants";

const savedTheme = storage.get(STORAGE_KEYS.THEME, "dark");

// Apply theme to document
const applyTheme = (theme) => {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
};

applyTheme(savedTheme);

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    theme: savedTheme,
    mobileMenuOpen: false,
    searchOpen: false,
  },
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      storage.set(STORAGE_KEYS.THEME, state.theme);
      applyTheme(state.theme);
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      storage.set(STORAGE_KEYS.THEME, action.payload);
      applyTheme(action.payload);
    },
    toggleMobileMenu: (state) => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu: (state) => {
      state.mobileMenuOpen = false;
    },
    toggleSearch: (state) => {
      state.searchOpen = !state.searchOpen;
    },
    closeSearch: (state) => {
      state.searchOpen = false;
    },
  },
});

export const { toggleTheme, setTheme, toggleMobileMenu, closeMobileMenu, toggleSearch, closeSearch } = uiSlice.actions;

export const selectTheme = (state) => state.ui.theme;
export const selectIsDark = (state) => state.ui.theme === "dark";
export const selectMobileMenuOpen = (state) => state.ui.mobileMenuOpen;
export const selectSearchOpen = (state) => state.ui.searchOpen;

export default uiSlice.reducer;
