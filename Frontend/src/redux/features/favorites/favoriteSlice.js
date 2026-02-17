// redux/features/favorites/favoriteSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { getFavoritesFromLocalStorage } from "../../../Utils/localStorage";

const initialState = {
  favorites: getFavoritesFromLocalStorage() || [],
};

const favoriteSlice = createSlice({
  name: "favorites",
  initialState, // ✅ USE THE OBJECT, NOT []
  reducers: {
    addToFavorites(state, action) {
      state.favorites.push(action.payload);
    },
    removeFromFavorites(state, action) {
      state.favorites = state.favorites.filter(
        (p) => p._id !== action.payload._id,
      );
    },
  },
});

export const { addToFavorites, removeFromFavorites } = favoriteSlice.actions;

// ✅ CORRECT SELECTOR EXPORT
export const selectFavoriteProduct = (state) => state.favorites.favorites;

export default favoriteSlice.reducer;
