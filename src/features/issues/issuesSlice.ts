import { createSlice, createSelector, type PayloadAction } from '@reduxjs/toolkit';
import type { Issue, IssueStatus } from '@/types/issue';
import type { RootState } from '@/lib/store';

interface IssuesState {
  boardIssues: Issue[];
  selectedIssueId: string | null;
  isDragging: boolean;
}

const initialState: IssuesState = {
  boardIssues: [],
  selectedIssueId: null,
  isDragging: false,
};

const issuesSlice = createSlice({
  name: 'issues',
  initialState,
  reducers: {
    setBoardIssues(state, action: PayloadAction<Issue[]>) {
      state.boardIssues = action.payload;
    },

    moveIssueOptimistic(
      state,
      action: PayloadAction<{ issueId: string; newStatus: IssueStatus; newPosition: number }>,
    ) {
      const issue = state.boardIssues.find((i) => i.id === action.payload.issueId);
      if (issue) {
        issue.status = action.payload.newStatus;
        issue.position = action.payload.newPosition;
      }
    },

    addOptimisticIssue(state, action: PayloadAction<Issue>) {
      state.boardIssues.unshift(action.payload);
    },

    removeOptimisticIssue(state, action: PayloadAction<string>) {
      state.boardIssues = state.boardIssues.filter((i) => i.id !== action.payload);
    },

    rollbackIssue(state, action: PayloadAction<Issue>) {
      const idx = state.boardIssues.findIndex((i) => i.id === action.payload.id);
      if (idx !== -1) {
        state.boardIssues[idx] = action.payload;
      }
    },

    setSelectedIssue(state, action: PayloadAction<string | null>) {
      state.selectedIssueId = action.payload;
    },

    setIsDragging(state, action: PayloadAction<boolean>) {
      state.isDragging = action.payload;
    },
  },
});

export const {
  setBoardIssues,
  moveIssueOptimistic,
  addOptimisticIssue,
  removeOptimisticIssue,
  rollbackIssue,
  setSelectedIssue,
  setIsDragging,
} = issuesSlice.actions;

// Base selectors
export const selectBoardIssues = (state: RootState): Issue[] => state.issues.boardIssues;
export const selectSelectedIssueId = (state: RootState): string | null =>
  state.issues.selectedIssueId;
export const selectIsDragging = (state: RootState): boolean => state.issues.isDragging;

// Memoized per-status selector factory
export const selectIssuesByStatus = (status: IssueStatus) =>
  createSelector(selectBoardIssues, (issues) =>
    issues
      .filter((i) => i.status === status)
      .sort((a, b) => a.position - b.position),
  );

export default issuesSlice.reducer;
