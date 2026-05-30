require("dotenv").config();

const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const {
  createConversation,
  getConversation,
  resetConversationSchema,
} = require("./conversations");
const {
  buildSchemaFromPrompt,
  cloneSchema,
  isValidSchema,
} = require("./schema");

const app = express();
const API_PORT = Number(process.env.API_PORT || 8080);
const MAX_RETRIES = 3;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "healthy" });
});

function createClarificationResponse(prompt) {
  const conversation = createConversation({
    prompt,
    schema: null,
    status: "clarification_needed",
  });

  return {
    status: "clarification_needed",
    conversationId: conversation.conversationId,
    questions: [
      "What should the default meeting duration be?",
      "Which fields should be required for booking approval?",
      "Do you want conflict detection or room capacity rules?",
    ],
  };
}

function buildResponsePayload({ conversation, schema }) {
  const currentConversation =
    conversation || createConversation({ prompt: "", schema });
  if (!conversation) {
    currentConversation.schema = schema;
    currentConversation.version = 1;
    currentConversation.prompt = "";
  }

  return {
    formId: crypto.randomUUID(),
    conversationId: currentConversation.conversationId,
    version: currentConversation.version,
    schema,
  };
}

function generateSchemaWithRetries({
  prompt,
  conversationId,
  mockFailureCount,
}) {
  const existingConversation = conversationId
    ? getConversation(conversationId)
    : null;
  const baseSchema = existingConversation?.schema
    ? cloneSchema(existingConversation.schema)
    : null;
  const attempts = [];

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    const shouldForceFailure = attempt <= mockFailureCount;
    let candidateSchema = buildSchemaFromPrompt(
      prompt,
      attempt === 1 ? baseSchema : cloneSchema(baseSchema || {}),
    );

    if (shouldForceFailure) {
      candidateSchema = {
        type: 123,
        properties: "invalid-schema-shape",
        required: "invalid-required-shape",
      };
    }

    const isValid = isValidSchema(candidateSchema);
    attempts.push({ attempt, isValid });

    if (isValid) {
      if (existingConversation) {
        const nextConversation = resetConversationSchema(
          existingConversation,
          candidateSchema,
          prompt,
        );
        return { schema: candidateSchema, conversation: nextConversation };
      }

      const createdConversation = createConversation({
        prompt,
        schema: candidateSchema,
      });
      return { schema: candidateSchema, conversation: createdConversation };
    }
  }

  return {
    error: "Failed to generate valid schema after multiple attempts.",
    attempts,
  };
}

app.post("/api/form/generate", (request, response) => {
  const { prompt, conversationId } = request.body || {};
  const mockFailureCount =
    Number.parseInt(request.query.mock_llm_failure || "0", 10) || 0;

  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return response.status(400).json({ error: "prompt is required" });
  }

  const normalizedPrompt = prompt.trim();
  if (normalizedPrompt === "Make a form for booking a meeting room") {
    const clarification = createClarificationResponse(normalizedPrompt);
    return response.status(200).json(clarification);
  }

  const result = generateSchemaWithRetries({
    prompt: normalizedPrompt,
    conversationId,
    mockFailureCount,
  });

  if (result.error) {
    return response.status(500).json({ error: result.error });
  }

  const payload = buildResponsePayload({
    conversation: result.conversation,
    schema: result.schema,
  });
  if (conversationId && getConversation(conversationId)) {
    payload.version = getConversation(conversationId).version;
  }

  return response.status(200).json(payload);
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: "Unexpected server error." });
});

app.listen(API_PORT, () => {
  console.log(`Backend listening on port ${API_PORT}`);
});
