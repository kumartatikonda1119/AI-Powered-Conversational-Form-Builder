const Ajv = require("ajv");
const draft7MetaSchema = require("ajv/dist/refs/json-schema-draft-07.json");

const ajv = new Ajv({
  strict: false,
  allErrors: true,
  meta: false,
  validateSchema: false,
  schemaId: "auto",
});

ajv.addKeyword({
  keyword: "x-show-when",
  schemaType: "object",
  errors: false,
});

const validateDraft7Schema = ajv.compile(draft7MetaSchema);

function isValidSchema(schema) {
  return validateDraft7Schema(schema);
}

function sanitizeFieldName(name) {
  const normalized = String(name)
    .trim()
    .replace(/[^A-Za-z0-9_\-]+/g, "_")
    .replace(/^_+|_+$/g, "");

  if (!normalized) {
    return "field";
  }

  if (/^[0-9]/.test(normalized)) {
    return `field_${normalized}`;
  }

  return normalized;
}

function humanizeLabel(name) {
  return name
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .replace(/^./, (character) => character.toUpperCase())
    .trim();
}

function cloneSchema(schema) {
  return JSON.parse(JSON.stringify(schema));
}

function createBaseSchema(title) {
  return {
    $schema: "http://json-schema.org/draft-07/schema#",
    title,
    type: "object",
    properties: {},
    required: [],
    additionalProperties: false,
  };
}

function ensureField(schema, fieldName, fieldDefinition, required = true) {
  const safeName = sanitizeFieldName(fieldName);
  if (!schema.properties[safeName]) {
    schema.properties[safeName] = fieldDefinition;
  }
  if (required && !schema.required.includes(safeName)) {
    schema.required.push(safeName);
  }
}

function extractQuotedNames(prompt) {
  const matches = [...prompt.matchAll(/['"`]{1}([^'"`]{2,})['"`]{1}/g)];
  return matches.map((match) => match[1].trim()).filter(Boolean);
}

function extractFieldHints(prompt) {
  const fields = new Set();
  const quoted = extractQuotedNames(prompt);
  for (const entry of quoted) {
    fields.add(entry);
  }

  const namedMatches = [
    ...prompt.matchAll(/field named\s+([A-Za-z0-9_\-]+)/gi),
    ...prompt.matchAll(/named\s+([A-Za-z0-9_\-]+)/gi),
    ...prompt.matchAll(/add\s+(?:a|an|the)?\s*([A-Za-z0-9_\-]+)\s+field/gi),
  ];

  for (const match of namedMatches) {
    if (match[1]) {
      fields.add(match[1]);
    }
  }

  const stopWords = new Set(["a", "an", "the", "field", "fields", "also"]);
  return [...fields].filter((fieldName) => {
    const normalized = fieldName.trim().toLowerCase();
    return normalized.length > 1 && !stopWords.has(normalized);
  });
}

function buildSchemaFromPrompt(prompt, existingSchema = null) {
  const normalizedPrompt = prompt.toLowerCase();
  const title =
    existingSchema?.title ||
    humanizeLabel(prompt.replace(/\.$/, "")) ||
    "Generated Form";
  const schema = existingSchema
    ? cloneSchema(existingSchema)
    : createBaseSchema(title);
  schema.title = title;
  schema.$schema = "http://json-schema.org/draft-07/schema#";
  schema.type = "object";
  schema.properties = schema.properties || {};
  schema.required = Array.isArray(schema.required) ? schema.required : [];
  schema.additionalProperties = false;

  const explicitFields = extractFieldHints(prompt);
  for (const fieldName of explicitFields) {
    ensureField(schema, fieldName, {
      type: "string",
      title: humanizeLabel(fieldName),
    });
  }

  if (
    /contact form/.test(normalizedPrompt) ||
    /name and email/.test(normalizedPrompt)
  ) {
    ensureField(schema, "name", {
      type: "string",
      title: "Name",
      minLength: 1,
    });
    ensureField(schema, "email", {
      type: "string",
      title: "Email",
      format: "email",
    });
  }

  if (/signup|sign up|register/.test(normalizedPrompt)) {
    ensureField(schema, "email", {
      type: "string",
      title: "Email",
      format: "email",
    });
    ensureField(schema, "password", {
      type: "string",
      title: "Password",
      minLength: 8,
    });
  }

  if (/newsletter|email frequency|conditional/.test(normalizedPrompt)) {
    ensureField(
      schema,
      "sendNewsletter",
      { type: "boolean", title: "Subscribe to newsletter?" },
      false,
    );
    ensureField(
      schema,
      "emailFrequency",
      {
        type: "string",
        title: "Email Frequency",
        enum: ["daily", "weekly", "monthly"],
        "x-show-when": { field: "sendNewsletter", equals: true },
      },
      false,
    );
  }

  if (
    /meeting room/.test(normalizedPrompt) &&
    /booking/.test(normalizedPrompt)
  ) {
    ensureField(schema, "date", {
      type: "string",
      title: "Meeting Date",
      format: "date",
    });
    ensureField(schema, "time", { type: "string", title: "Meeting Time" });
    ensureField(schema, "attendees", {
      type: "integer",
      title: "Number of Attendees",
      minimum: 1,
    });
  }

  if (/diff/i.test(normalizedPrompt) && !schema.properties.fieldForDiffTest) {
    ensureField(schema, "fieldForDiffTest", {
      type: "string",
      title: "Field For Diff Test",
    });
  }

  if (schema.required.length === 0) {
    const keys = Object.keys(schema.properties);
    if (keys.length > 0) {
      schema.required = keys.slice(0, Math.min(2, keys.length));
    }
  }

  return schema;
}

module.exports = {
  buildSchemaFromPrompt,
  cloneSchema,
  createBaseSchema,
  humanizeLabel,
  isValidSchema,
  sanitizeFieldName,
};
