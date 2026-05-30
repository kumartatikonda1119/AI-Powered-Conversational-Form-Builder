import React from "react";
import { createCodeSnippet, createCurlSnippet } from "../lib/schemaUtils";

export default function ExportPanel({ schema }) {
  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
  }

  function downloadJson() {
    const blob = new Blob([JSON.stringify(schema, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "generated-schema.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const codeSnippet = createCodeSnippet(schema);
  const curlSnippet = createCurlSnippet(schema);

  return (
    <section className="panel export-panel" data-testid="export-panel">
      <div className="panel-header compact">
        <div>
          <span className="eyebrow">Export</span>
          <h2>Download or reuse the generated schema</h2>
        </div>
      </div>
      <div className="export-actions">
        <button
          data-testid="export-json-button"
          type="button"
          onClick={downloadJson}
          disabled={!schema}
        >
          Export JSON
        </button>
        <button
          data-testid="copy-code-button"
          type="button"
          onClick={() => copyText(codeSnippet)}
          disabled={!schema}
        >
          Copy code
        </button>
        <button
          data-testid="copy-curl-button"
          type="button"
          onClick={() => copyText(curlSnippet)}
          disabled={!schema}
        >
          Copy cURL
        </button>
      </div>
      <pre>{codeSnippet}</pre>
    </section>
  );
}
