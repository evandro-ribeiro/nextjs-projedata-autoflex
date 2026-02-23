import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RawMaterial {
  id: string;
  name: string;
  stockQuantity: number;
}

interface RawMaterialState {
  items: RawMaterial[];
}

const initialState: RawMaterialState = {
  items: [],
};

export const rawMaterialSlice = createSlice({
  name: "rawMaterials",
  initialState,
  reducers: {
    setMaterials: (state, action: PayloadAction<RawMaterial[]>) => {
      state.items = action.payload;
    },
  },
});

export const { setMaterials } = rawMaterialSlice.actions;
export default rawMaterialSlice.reducer;
