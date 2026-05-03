import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/lib/store';

interface UiState {
  sidebarExpanded: boolean;
  createIssueOpen: boolean;
}

const initialState: UiState = {
  sidebarExpanded: true,
  createIssueOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarExpanded = !state.sidebarExpanded;
    },
    setSidebarExpanded(state, action: PayloadAction<boolean>) {
      state.sidebarExpanded = action.payload;
    },
    setCreateIssueOpen(state, action: PayloadAction<boolean>) {
      state.createIssueOpen = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarExpanded, setCreateIssueOpen } = uiSlice.actions;

export const selectSidebarExpanded = (state: RootState): boolean =>
  state.ui.sidebarExpanded;

export const selectCreateIssueOpen = (state: RootState): boolean =>
  state.ui.createIssueOpen;

export default uiSlice.reducer;
