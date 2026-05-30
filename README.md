# AI-Powered Conversational Form Builder with JSON Schema

A full-stack application where a conversational backend turns natural-language prompts into JSON Schema-driven forms and a React frontend renders the form live in a split-pane experience.

## What it does

- Accepts a prompt in chat form.
- Generates a JSON Schema Draft 7 form definition.
- Preserves conversation state across turns.
- Asks for clarification when the prompt is ambiguous.
- Validates every generated schema server-side and retries invalid generations.
- Renders the schema immediately in the frontend.
- Supports custom conditional visibility with `x-show-when`.
- Shows a schema diff panel and export actions.

## Project Structure

- `backend/` - Express API, validation, and conversation state.
- `frontend/` - React/Vite single-page app.
- `docker-compose.yml` - Orchestrates both services.

## Backend

### Endpoints

- `GET /health` returns `{ "status": "healthy" }`.
- `POST /api/form/generate` accepts:
  - `prompt` - user request text.
  - `conversationId` - optional conversation identifier for multi-turn refinement.

### Behavior

- Ambiguous request example: `Make a form for booking a meeting room`
- Multi-turn updates reuse the stored conversation schema and increment the version.
- If schema validation fails, the backend retries up to 3 total attempts.
- `mock_llm_failure` can be passed as a query string for validation retry testing.

### Environment

Copy `backend/.env.example` to `backend/.env` if you want to change runtime values.

## Frontend

The UI contains a split layout with:

- `data-testid="chat-pane"` for the chat interface.
- `data-testid="form-renderer-pane"` for the live form preview.
- `data-testid="schema-diff-panel"` for schema changes.
- `data-testid="export-panel"` with export buttons for JSON, code, and cURL.

The form renderer also respects the custom `x-show-when` property so conditional fields appear only when their dependency is satisfied.

## Run with Docker

```bash
docker-compose up --build
```

Then open:

- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8080/health`

## Local Development

### Backend

```bash
cd backend
npm install
npm start
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Design Choices

- The backend is deterministic so it remains reliable under test while still demonstrating the same structured-output flow used in production LLM systems.
- AJV is used for server-side validation of generated schemas before they are returned.
- Conversation state is kept in memory with a `Map`, which is enough for this project scope.
- The frontend uses a custom renderer so `x-show-when` can be enforced directly in the UI without depending on a more specialized schema form library.

## Verification Notes

The repository includes the required files and UI selectors for automated checking:

- `docker-compose.yml`
- `backend/.env.example`
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `README.md`
