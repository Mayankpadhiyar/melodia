// ============================================================
// src/features/auth/slice.js
// Authentication state management
// ============================================================

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { storage } from "../../utils";
import { STORAGE_KEYS, ROLES } from "../../constants";
import { MOCK_USERS } from "../../constants/mockData";

// ─── Async Thunks ─────────────────────────────────────────────────────────────

/**
 * Login with email and password (mocked – replace with real API call)
 */
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      // Simulate network delay
      await new Promise((r) => setTimeout(r, 800));

      // Retrieve registered users from localStorage
      const registeredUsers = storage.get("REGISTERED_USERS") || [];

      // Combine MOCK_USERS and registered users for backward compatibility, or just use registered users.
      // Wait, let's include MOCK_USERS so existing mock accounts still work, but give priority to registeredUsers
      const allUsers = [...MOCK_USERS, ...registeredUsers];

      const user = allUsers.find(
        (u) => u.email === email && u.password === password
      );

      if (!user) {
        return rejectWithValue("Invalid email or password.");
      }

      // Create a mock JWT-like token
      const token = btoa(JSON.stringify({ id: user.id, role: user.role, exp: Date.now() + 7 * 24 * 3600 * 1000 }));
      const userData = { id: user.id, name: user.name, email: user.email, role: user.role, addresses: user.addresses };

      storage.set(STORAGE_KEYS.TOKEN, token);
      storage.set(STORAGE_KEYS.USER, userData);

      return { user: userData, token };
    } catch (err) {
      return rejectWithValue("Login failed. Please try again.");
    }
  }
);

/**
 * Register a new user (mocked)
 */
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      await new Promise((r) => setTimeout(r, 1000));

      const registeredUsers = storage.get("REGISTERED_USERS") || [];
      const allUsers = [...MOCK_USERS, ...registeredUsers];

      const existingUser = allUsers.find((u) => u.email === email);
      if (existingUser) {
        return rejectWithValue("An account with this email already exists.");
      }

      const newUser = {
        id: `u${Date.now()}`,
        name,
        email,
        password, // Store password for future logins
        role: ROLES.USER,
        addresses: [],
        createdAt: new Date().toISOString(),
      };

      // Save new user to registered users in localStorage
      registeredUsers.push(newUser);
      storage.set("REGISTERED_USERS", registeredUsers);

      const token = btoa(JSON.stringify({ id: newUser.id, role: newUser.role, exp: Date.now() + 7 * 24 * 3600 * 1000 }));
      
      // Do not store the password in the active session user object
      const activeUser = { ...newUser };
      delete activeUser.password;

      storage.set(STORAGE_KEYS.TOKEN, token);
      storage.set(STORAGE_KEYS.USER, activeUser);

      return { user: activeUser, token };
    } catch {
      return rejectWithValue("Registration failed. Please try again.");
    }
  }
);

/**
 * Restore session from localStorage
 */
export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const token = storage.get(STORAGE_KEYS.TOKEN);
      const user = storage.get(STORAGE_KEYS.USER);

      if (!token || !user) return rejectWithValue("No session");

      // Check token expiry
      try {
        const { exp } = JSON.parse(atob(token));
        if (Date.now() > exp) {
          storage.remove(STORAGE_KEYS.TOKEN);
          storage.remove(STORAGE_KEYS.USER);
          return rejectWithValue("Session expired");
        }
      } catch {
        return rejectWithValue("Invalid token");
      }

      return { user, token };
    } catch {
      return rejectWithValue("Session restore failed");
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialToken = storage.get(STORAGE_KEYS.TOKEN);
const initialUser = storage.get(STORAGE_KEYS.USER);
let isAuth = false;

if (initialToken && initialUser) {
  try {
    const { exp } = JSON.parse(atob(initialToken));
    if (Date.now() <= exp) {
      isAuth = true;
    }
  } catch {
    // Ignore invalid token
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: isAuth ? initialUser : null,
    token: isAuth ? initialToken : null,
    isAuthenticated: isAuth,
    isLoading: false,
    error: null,
    sessionRestored: false,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      storage.remove(STORAGE_KEYS.TOKEN);
      storage.remove(STORAGE_KEYS.USER);
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUserAddresses: (state, action) => {
      if (state.user) {
        state.user.addresses = action.payload;
        storage.set(STORAGE_KEYS.USER, state.user);
      }
    },
  },
  extraReducers: (builder) => {
    // ── Login ──
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Register ──
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });

    // ── Restore Session ──
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.sessionRestored = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.sessionRestored = true;
      });
  },
});

export const { logout, clearError, updateUserAddresses } = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsAdmin = (state) => state.auth.user?.role === "admin";
export const selectAuthLoading = (state) => state.auth.isLoading;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
