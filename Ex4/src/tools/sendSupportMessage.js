/**
 * sendSupportMessage — Exercise 3.2
 *
 * Factory for the state-mutating `sendSupportMessage` WebMCP tool. Execution
 * is gated behind a mandatory Human-in-the-Loop confirmation: no network call
 * is made unless the user explicitly approves.
 */

/**
 * @param {Object} deps
 * @param {(roomId: string, message: string) => Promise<Object>} deps.postMessageToApi
 * @returns {Object} WebMCP tool definition.
 */
export function createSendSupportMessageTool({ postMessageToApi }) {
  return {
    name: 'sendSupportMessage',
    description:
      'Post a public support message to a chat room. Requires explicit human confirmation before sending.',
    parameters: {
      type: 'object',
      properties: {
        roomId: { type: 'string' },
        message: { type: 'string', maxLength: 2000 },
      },
      required: ['roomId', 'message'],
    },
    readOnlyHint: false,
    execute: async ({ roomId, message }) => {
      // Enforce Human Confirmation Modal for State Mutation
      const confirmed = await navigator.modelContext.requestUserInteraction({
        type: 'confirm',
        prompt: `Post public appeal to room ${roomId}: "${message}"?`,
      });

      if (!confirmed) {
        throw new Error('Action canceled by user');
      }

      return await postMessageToApi(roomId, message);
    },
  };
}
