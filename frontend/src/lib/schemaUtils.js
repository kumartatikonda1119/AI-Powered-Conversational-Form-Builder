export function computeSchemaDiff(previousSchema, nextSchema) {
  const diffs = [];
  const previousProperties = previousSchema?.properties || {};
  const nextProperties = nextSchema?.properties || {};
  const previousKeys = new Set(Object.keys(previousProperties));
  const nextKeys = new Set(Object.keys(nextProperties));

  for (const key of nextKeys) {
    if (!previousKeys.has(key)) {
      diffs.push(`+ ${key}`);
    }
  }

  for (const key of previousKeys) {
    if (!nextKeys.has(key)) {
      diffs.push(`- ${key}`);
    }
  }

  for (const key of nextKeys) {
    if (!previousKeys.has(key)) {
      continue;
    }

    const previousValue = JSON.stringify(previousProperties[key]);
    const nextValue = JSON.stringify(nextProperties[key]);
    if (previousValue !== nextValue) {
      diffs.push(`~ ${key}`);
    }
  }

  return diffs;
}

export function createDefaultFormData(schema) {
  const formData = {};
  const properties = schema?.properties || {};

  for (const [fieldName, definition] of Object.entries(properties)) {
    if (definition.type === "boolean") {
      formData[fieldName] = false;
    } else if (definition.type === "number" || definition.type === "integer") {
      formData[fieldName] = "";
    } else {
      formData[fieldName] = "";
    }
  }

  return formData;
}

export function shouldShowField(definition, formData) {
  const condition = definition?.["x-show-when"];
  if (!condition) {
    return true;
  }

  const fieldValue = formData?.[condition.field];
  return fieldValue === condition.equals;
}

export function createCodeSnippet(schema) {
  return `import { useState } from 'react';\n\nconst schema = ${JSON.stringify(schema, null, 2)};\n\nexport default function GeneratedForm() {\n  const [formData, setFormData] = useState({});\n  return <pre>{JSON.stringify({ schema, formData }, null, 2)}</pre>;\n}`;
}

export function createCurlSnippet(schema) {
  const payload = {
    prompt: `Generate a form based on ${schema?.title || "the current schema"}`,
  };

  return `curl -X POST http://localhost:8080/api/form/generate -H "Content-Type: application/json" -d '${JSON.stringify(payload)}'`;
}
