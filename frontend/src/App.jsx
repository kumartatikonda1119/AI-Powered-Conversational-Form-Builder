import React, { useEffect, useMemo, useState } from "react";
import ChatPane from "./components/ChatPane";
import ExportPanel from "./components/ExportPanel";
import FormRenderer from "./components/FormRenderer";
import SchemaDiffPanel from "./components/SchemaDiffPanel";
import { generateSchema } from "./lib/api";
import { computeSchemaDiff } from "./lib/schemaUtils";

const initialMessages = [
  {
    id: "welcome",
    role: "assistant",
    text: "Describe the form you want, and I will generate a schema and render it live.",
  },
];

export default function App() {
  const [messages, setMessages] = useState(initialMessages);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [schema, setSchema] = useState(null);
  const [previousSchema, setPreviousSchema] = useState(null);
  const [diffs, setDiffs] = useState([]);
  const [conversationStatus, setConversationStatus] = useState("Ready");

  const schemaTitle = useMemo(
    () => schema?.title || "Generated form",
    [schema],
  );

  useEffect(() => {
    document.title = schemaTitle;
  }, [schemaTitle]);

  async function handleSubmit(event) {
    event.preventDefault();
    const prompt = inputValue.trim();
    if (!prompt) {
      return;
    }

    const messageId = crypto.randomUUID();
    setMessages((current) => [
      ...current,
      { id: messageId, role: "user", text: prompt },
    ]);
    setInputValue("");
    setLoading(true);
    setError("");
    setConversationStatus("Generating");

    try {
      const response = await generateSchema({ prompt, conversationId });

      if (response.status === "clarification_needed") {
        setConversationId(response.conversationId);
        setConversationStatus("Clarification needed");
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text: response.questions.join(" "),
          },
        ]);
        return;
      }

      setConversationId(response.conversationId || conversationId);
      setPreviousSchema((current) => schema || current);
      setSchema(response.schema);
      setDiffs(computeSchemaDiff(schema, response.schema));
      setConversationStatus(`Version ${response.version}`);
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: `Generated version ${response.version} of the schema.`,
        },
      ]);
    } catch (generationError) {
      setError(generationError.message || "Unable to generate schema.");
      setConversationStatus("Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="hero-banner">
        <div>
          <span className="eyebrow">
            AI-Powered Conversational Form Builder
          </span>
          <h1>Structured forms from ordinary language.</h1>
        </div>
        <p>
          The backend validates every generated schema, retries invalid results,
          and keeps the conversation state in memory so the frontend can render
          live updates.
        </p>
      </header>

      <div className="split-layout">
        <ChatPane
          messages={messages}
          inputValue={inputValue}
          onInputChange={(event) => setInputValue(event.target.value)}
          onSubmit={handleSubmit}
          loading={loading}
          error={error}
          conversationStatus={conversationStatus}
        />

        <section className="right-stack" data-testid="form-renderer-pane">
          <div className="panel">
            <div className="panel-header compact">
              <div>
                <span className="eyebrow">Live Preview</span>
                <h2>{schemaTitle}</h2>
              </div>
            </div>
            <FormRenderer schema={schema} />
          </div>

          <SchemaDiffPanel diffs={diffs} />
          <ExportPanel schema={schema} />
        </section>
      </div>
    </main>
  );
}
