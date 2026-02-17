import { createSlice } from "@reduxjs/toolkit";

const initialState = localStorage.getItem("cart")
  ? JSON.parse(localStorage.getItem("cart"))
  : {
      cartItems: {}, // 🔥 HashMap instead of array
      shippingAddress: {},
      paymentMethod: "razorpay",
    };

const persistCart = (state) => {
  localStorage.setItem("cart", JSON.stringify(state));
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { user, rating, numReviews, reviews, ...item } = action.payload;
    
      const MAX_LIMIT = 2;
    
      // 🔥 Enforce purchase limit in frontend
      if (item.qty > MAX_LIMIT) {
        item.qty = MAX_LIMIT;
      }
    
      state.cartItems[item._id] = item;
    
      localStorage.setItem("cart", JSON.stringify(state));
    },
    

    removeFromCart: (state, action) => {
      delete state.cartItems[action.payload]; // O(1)
      persistCart(state);
    },

    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      persistCart(state);
    },

    savePaymentMethod: (state, action) => {
      state.paymentMethod = action.payload;
      persistCart(state);
    },

    clearCartItems: (state) => {
      state.cartItems = {};
      persistCart(state);
    },

    resetCart: () => initialState,
  },
});

export const {
  addToCart,
  removeFromCart,
  savePaymentMethod,
  saveShippingAddress,
  clearCartItems,
  resetCart,
} = cartSlice.actions;

export default cartSlice.reducer;
