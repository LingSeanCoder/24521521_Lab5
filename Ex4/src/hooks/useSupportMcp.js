/**
 * useSupportMcp — Exercise 3.2
 *
 * Registers the state-mutating `sendSupportMessage` tool on
 * navigator.modelContext. The latest postMessageToApi callback is held in a ref
 * so the registration effect keeps an empty dependency array while always
 * calling the current callback.
 */

import { useEffect, useRef } from 'react';

import { createSendSupportMessageTool } from '../tools/sendSupportMessage';

/**
 * @param {(roomId: string, message: string) => Promise<Object>} postMessageToApi
 */
export function useSupportMcp(postMessageToApi) {
  const postRef = useRef(postMessageToApi);

  // Keep the ref current without re-running the registration effect.
  postRef.current = postMessageToApi;

  useEffect(() => {
    if (!('modelContext' in navigator)) return undefined;

    const tool = createSendSupportMessageTool({
      postMessageToApi: (roomId, message) => postRef.current(roomId, message),
    });

    navigator.modelContext.registerTool(tool);

    return () => navigator.modelContext.unregisterTool('sendSupportMessage');
  }, []);
}
