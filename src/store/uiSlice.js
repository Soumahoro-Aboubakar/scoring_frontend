import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'architect_ui_state';

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const persisted = loadState();

const initialState = {
  homeFilter: persisted.homeFilter || 'top',
  homeSelectedDate: persisted.homeSelectedDate || null,
  matchFilters: persisted.matchFilters || { status: 'all', recommendation: 'all' },
};

const persist = (state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      homeFilter: state.homeFilter,
      homeSelectedDate: state.homeSelectedDate,
      matchFilters: state.matchFilters,
    }));
  } catch {
    // UI persistence is optional.
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setHomeFilter(state, action) {
      state.homeFilter = action.payload;
      persist(state);
    },
    setHomeSelectedDate(state, action) {
      state.homeSelectedDate = action.payload;
      persist(state);
    },
    setMatchFilter(state, action) {
      const { key, value } = action.payload;
      state.matchFilters[key] = value;
      persist(state);
    },
  },
});

export const { setHomeFilter, setHomeSelectedDate, setMatchFilter } = uiSlice.actions;
export default uiSlice.reducer;
