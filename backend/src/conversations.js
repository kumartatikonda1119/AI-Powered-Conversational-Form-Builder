const { randomUUID } = require("crypto");

const conversations = new Map();

function createConversation({ prompt, schema, status = "active" }) {
  const conversationId = randomUUID();
  const conversation = {
    conversationId,
    prompt,
    schema,
    version: schema ? 1 : 0,
    status,
  };
  conversations.set(conversationId, conversation);
  return conversation;
}

function getConversation(conversationId) {
  return conversations.get(conversationId) || null;
}

function saveConversation(conversation) {
  conversations.set(conversation.conversationId, conversation);
  return conversation;
}

function resetConversationSchema(conversation, schema, prompt) {
  conversation.schema = schema;
  conversation.prompt = prompt;
  conversation.version = conversation.version + 1;
  conversation.status = "active";
  conversations.set(conversation.conversationId, conversation);
  return conversation;
}

module.exports = {
  createConversation,
  getConversation,
  saveConversation,
  resetConversationSchema,
};
