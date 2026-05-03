import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Notification } from '@/types/notification';
import type { RootState } from '@/lib/store';

interface NotificationsState {
  items: Notification[];
  unreadCount: number;
  isDropdownOpen: boolean;
}

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  isDropdownOpen: false,
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.items = action.payload;
    },
    addNotification(state, action: PayloadAction<Notification>) {
      state.items.unshift(action.payload);
      if (!action.payload.isRead) state.unreadCount += 1;
    },
    markAllRead(state) {
      state.items.forEach((n) => { n.isRead = true; });
      state.unreadCount = 0;
    },
    markRead(state, action: PayloadAction<string>) {
      const item = state.items.find((n) => n.id === action.payload);
      if (item && !item.isRead) {
        item.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    incrementUnreadCount(state) {
      state.unreadCount += 1;
    },
    toggleDropdown(state) {
      state.isDropdownOpen = !state.isDropdownOpen;
    },
    closeDropdown(state) {
      state.isDropdownOpen = false;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  markAllRead,
  markRead,
  incrementUnreadCount,
  toggleDropdown,
  closeDropdown,
} = notificationsSlice.actions;

export const selectNotifications = (state: RootState) => state.notifications.items;
export const selectUnreadCount = (state: RootState) => state.notifications.unreadCount;
export const selectIsDropdownOpen = (state: RootState) => state.notifications.isDropdownOpen;

export default notificationsSlice.reducer;
