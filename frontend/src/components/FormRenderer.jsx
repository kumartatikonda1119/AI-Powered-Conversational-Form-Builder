import React, { useEffect, useMemo, useState } from "react";
import { createDefaultFormData, shouldShowField } from "../lib/schemaUtils";

function FieldControl({ name, definition, value, onChange }) {
  const label = definition.title || name;

  if (definition.type === "boolean") {
    return (
      <label className="field-control checkbox-control">
        <input
          type="checkbox"
          name={name}
          checked={Boolean(value)}
          onChange={(event) => onChange(name, event.target.checked)}
        />
        <span>{label}</span>
      </label>
    );
  }

  if (definition.enum) {
    return (
      <label className="field-control">
        <span>{label}</span>
        <select
          name={name}
          value={value ?? ""}
          onChange={(event) => onChange(name, event.target.value)}
        >
          <option value="">Select an option</option>
          {definition.enum.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (definition.type === "integer" || definition.type === "number") {
    return (
      <label className="field-control">
        <span>{label}</span>
        <input
          type="number"
          name={name}
          value={value ?? ""}
          min={definition.minimum}
          onChange={(event) =>
            onChange(
              name,
              event.target.value === "" ? "" : Number(event.target.value),
            )
          }
        />
      </label>
    );
  }

  return (
    <label className="field-control">
      <span>{label}</span>
      <input
        type="text"
        name={name}
        value={value ?? ""}
        placeholder={label}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </label>
  );
}

export default function FormRenderer({ schema }) {
  const [formData, setFormData] = useState({});

  useEffect(() => {
    setFormData(createDefaultFormData(schema));
  }, [schema]);

  const entries = useMemo(
    () => Object.entries(schema?.properties || {}),
    [schema],
  );

  function handleChange(fieldName, nextValue) {
    setFormData((current) => ({
      ...current,
      [fieldName]: nextValue,
    }));
  }

  if (!schema) {
    return (
      <div className="empty-state" data-testid="empty-form-state">
        Start a conversation to generate a form schema.
      </div>
    );
  }

  return (
    <form className="generated-form" data-testid="generated-form">
      <div className="form-title-block">
        <h2>{schema.title || "Generated Form"}</h2>
        <p>
          {schema.description ||
            "The form updates as the conversation evolves."}
        </p>
      </div>

      <div className="fields-grid">
        {entries.map(([fieldName, definition]) => {
          if (!shouldShowField(definition, formData)) {
            return null;
          }

          return (
            <div
              key={fieldName}
              className="field-shell"
              data-testid={`field-${fieldName}`}
            >
              <FieldControl
                name={fieldName}
                definition={definition}
                value={formData[fieldName]}
                onChange={handleChange}
              />
            </div>
          );
        })}
      </div>
    </form>
  );
}
