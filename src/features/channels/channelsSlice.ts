import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Message } from '@/types/team';
import type { RootState } from '@/lib/store';

interface ChannelsState {
  activeChannelId: string | null;
  messages: Record<string, Message[]>;
  typingUsers: Record<string, string[]>;
}

const initialState: ChannelsState = {
  activeChannelId: null,
  messages: {},
  typingUsers: {},
};

const channelsSlice = createSlice({
  name: 'channels',
  initialState,
  reducers: {
    setActiveChannel(state, action: PayloadAction<string>) {
      state.activeChannelId = action.payload;
    },
    prependMessages(
      state,
      action: PayloadAction<{ channelId: string; messages: Message[] }>,
    ) {
      const { channelId, messages } = action.payload;
      state.messages[channelId] = [
        ...messages,
        ...(state.messages[channelId] ?? []),
      ];
    },
    appendMessage(
      state,
      action: PayloadAction<{ channelId: string; message: Message }>,
    ) {
      const { channelId, message } = action.payload;
      if (!state.messages[channelId]) state.messages[channelId] = [];
      state.messages[channelId].push(message);
    },
    setTypingUsers(
      state,
      action: PayloadAction<{ channelId: string; users: string[] }>,
    ) {
      state.typingUsers[action.payload.channelId] = action.payload.users;
    },
  },
});

export const { setActiveChannel, prependMessages, appendMessage, setTypingUsers } =
  channelsSlice.actions;

export const selectActiveChannelId = (state: RootState) => state.channels.activeChannelId;
export const selectChannelMessages = (channelId: string) => (state: RootState) =>
  state.channels.messages[channelId] ?? [];
export const selectTypingUsers = (channelId: string) => (state: RootState) =>
  state.channels.typingUsers[channelId] ?? [];

export default channelsSlice.reducer;
