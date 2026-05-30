import React from "react";

export default function ChatPane({
  messages,
  inputValue,
  onInputChange,
  onSubmit,
  loading,
  error,
  conversationStatus,
}) {
  return (
    <section className="panel chat-panel" data-testid="chat-pane">
      <div className="panel-header">
        <div>
          <span className="eyebrow">Conversational Builder</span>
          <h1>Describe a form in plain language.</h1>
        </div>
        <div className="status-pill">{conversationStatus}</div>
      </div>

      <div className="chat-history" aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.role}`}>
            <strong>{message.role === "user" ? "You" : "AI"}</strong>
            <p>{message.text}</p>
          </div>
        ))}
      </div>

      {error ? <div className="error-banner">{error}</div> : null}

      <form className="chat-composer" onSubmit={onSubmit}>
        <textarea
          value={inputValue}
          onChange={onInputChange}
          placeholder="Try: Create a contact form with name and email fields."
          rows={4}
        />
        <button
          type="submit"
          disabled={loading || inputValue.trim().length === 0}
        >
          {loading ? "Generating…" : "Send"}
        </button>
      </form>
    </section>
  );
}
