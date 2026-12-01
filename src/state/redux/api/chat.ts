import { api } from "../baseApi";
import type { ApiResponse } from "./groups";
import { getSocket } from "@/src/lib/socket";
import type { RootState } from "@/src/state/redux/store";
import type {
  ChatSearchUser,
  Conversation,
  CreateConversationArgs,
  Message,
  ReadPayload,
  SendMessageArgs,
} from "@/src/types/chat";

interface ListResponse<T> {
  items: T[];
}

export const chatApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getConversations: builder.query<Conversation[], void>({
      query: () => "/conversations",
      transformResponse: (response: ApiResponse<ListResponse<Conversation>>) =>
        response.data.items,
      providesTags: ["Conversation"],
    }),
    createConversation: builder.mutation<Conversation, CreateConversationArgs>({
      query: (body) => ({ url: "/conversations", method: "POST", body }),
      transformResponse: (response: ApiResponse<Conversation>) => response.data,
      invalidatesTags: ["Conversation"],
    }),
    searchChatUsers: builder.query<ChatSearchUser[], string>({
      query: (q) => ({ url: "/conversations/search-users", params: { q } }),
      transformResponse: (
        response: ApiResponse<ListResponse<ChatSearchUser>>,
      ) => response.data.items,
    }),
    getMessages: builder.query<Message[], string>({
      query: (conversationId) => `/conversations/${conversationId}/messages`,
      transformResponse: (response: ApiResponse<ListResponse<Message>>) =>
        response.data.items,
      providesTags: (_result, _error, conversationId) => [
        { type: "Message", id: conversationId },
      ],
      async onCacheEntryAdded(
        conversationId,
        { updateCachedData, cacheDataLoaded, cacheEntryRemoved },
      ) {
        const socket = getSocket();

        const handleNewMessage = (message: Message) => {
          if (message.conversationId !== conversationId) return;
          updateCachedData((draft) => {
            if (!draft.some((item) => item.id === message.id)) {
              draft.push(message);
            }
          });
        };

        const handleRead = (payload: ReadPayload) => {
          if (payload.conversationId !== conversationId) return;
          updateCachedData((draft) => {
            draft.forEach((item) => {
              if (item.senderId !== payload.readerId && !item.readAt) {
                item.readAt = payload.readAt;
              }
            });
          });
        };

        try {
          await cacheDataLoaded;
          socket.on("message:new", handleNewMessage);
          socket.on("message:read", handleRead);
        } catch {
          // cache entry was removed before data loaded
        }

        await cacheEntryRemoved;
        socket.off("message:new", handleNewMessage);
        socket.off("message:read", handleRead);
      },
    }),
    sendMessage: builder.mutation<Message, SendMessageArgs>({
      query: ({ conversationId, content, image }) => {
        const url = `/conversations/${conversationId}/messages`;
        if (!image) return { url, method: "POST", body: { content } };

        const body = new FormData();
        body.append("content", content);
        body.append("image", image);
        return { url, method: "POST", body };
      },
      transformResponse: (response: ApiResponse<Message>) => response.data,
      async onQueryStarted(
        { conversationId, content, image },
        { dispatch, getState, queryFulfilled },
      ): Promise<void> {
        const senderId = (getState() as RootState).auth.user?.id;
        if (!senderId) return;

        const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const previewUrl = image ? URL.createObjectURL(image) : null;

        dispatch(
          chatApi.util.updateQueryData(
            "getMessages",
            conversationId,
            (draft) => {
              draft.push({
                id: tempId,
                conversationId,
                senderId,
                content,
                messageType: image ? "IMAGE" : "TEXT",
                attachmentUrl: previewUrl,
                createdAt: new Date().toISOString(),
                readAt: null,
                status: "sending",
              });
            },
          ),
        );

        const replaceTemp = (sent?: Message) =>
          dispatch(
            chatApi.util.updateQueryData(
              "getMessages",
              conversationId,
              (draft) => {
                const index = draft.findIndex((item) => item.id === tempId);
                if (index !== -1) draft.splice(index, 1);
                if (sent && !draft.some((item) => item.id === sent.id)) {
                  draft.push(sent);
                }
              },
            ),
          );

        try {
          const { data: sent } = await queryFulfilled;
          replaceTemp(sent);
        } catch {
          replaceTemp();
        } finally {
          if (previewUrl) URL.revokeObjectURL(previewUrl);
        }
      },
      invalidatesTags: (_result, _error, { conversationId }) => [
        { type: "Message", id: conversationId },
        "Conversation",
      ],
    }),
    markMessageRead: builder.mutation<void, string>({
      query: (messageId) => ({
        url: `/messages/${messageId}/read`,
        method: "POST",
      }),
      invalidatesTags: ["Conversation"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetConversationsQuery,
  useSearchChatUsersQuery,
  useCreateConversationMutation,
  useGetMessagesQuery,
  useSendMessageMutation,
  useMarkMessageReadMutation,
} = chatApi;
