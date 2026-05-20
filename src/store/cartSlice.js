import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [], // { id, match, option, optionLabel }
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { match, option, optionLabel } = action.payload;
      const existingIndex = state.items.findIndex(item => item.id === match._id);
      
      if (existingIndex >= 0) {
        // Update option if already exists
        state.items[existingIndex] = { id: match._id, match, option, optionLabel };
      } else {
        // Add new
        state.items.push({ id: match._id, match, option, optionLabel });
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    clearCart: (state) => {
      state.items = [];
    }
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartItemCount = (state) => state.cart.items.length;
export const selectIsMatchInCart = (matchId) => (state) => state.cart.items.some(item => item.id === matchId);

export default cartSlice.reducer;
