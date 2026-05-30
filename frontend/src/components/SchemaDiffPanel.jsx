import React from "react";

export default function SchemaDiffPanel({ diffs }) {
  if (!diffs || diffs.length === 0) {
    return null;
  }

  return (
    <section className="panel diff-panel" data-testid="schema-diff-panel">
      <div className="panel-header compact">
        <div>
          <span className="eyebrow">Schema Diff</span>
          <h2>What changed in this turn</h2>
        </div>
      </div>
      <pre>{diffs.join("\n")}</pre>
    </section>
  );
}
