import { useSetAtom } from "jotai";
import { useEffect } from "react";
import { getInitialWindowParams } from "../contexts/WindowContext";
import { selectedAgentChatIdAtom } from "../features/agents/atoms";
import { useAgentSubChatStore } from "../features/agents/stores/sub-chat-store";

export function useWindowParams() {
  const setSelectedChatId = useSetAtom(selectedAgentChatIdAtom);
  const { setActiveSubChat, addToOpenSubChats, setChatId } =
    useAgentSubChatStore();

  // Apply initial window params (chatId/subChatId) when opening via "Open in new window"
  useEffect(() => {
    const params = getInitialWindowParams();
    if (params.chatId) {
      console.log(
        "[App] Opening chat from window params:",
        params.chatId,
        params.subChatId,
      );
      setSelectedChatId(params.chatId);
      setChatId(params.chatId);
      if (params.subChatId) {
        addToOpenSubChats(params.subChatId);
        setActiveSubChat(params.subChatId);
      }
    }
  }, [setSelectedChatId, setChatId, addToOpenSubChats, setActiveSubChat]);
}
