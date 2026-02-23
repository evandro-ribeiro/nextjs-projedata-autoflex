import { ProductPayload } from "@/services/api";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ProductState {
  items: ProductPayload[];
  loading: boolean;
}

const initialState: ProductState = {
  items: [],
  loading: false,
};

export const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<ProductPayload[]>) => {
      state.items = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setProducts, setLoading } = productSlice.actions;
export default productSlice.reducer;
