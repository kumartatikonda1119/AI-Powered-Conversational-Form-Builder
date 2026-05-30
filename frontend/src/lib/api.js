const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export async function generateSchema({
  prompt,
  conversationId,
  mockFailureCount,
}) {
  const url = new URL("/api/form/generate", API_BASE_URL);
  if (mockFailureCount) {
    url.searchParams.set("mock_llm_failure", String(mockFailureCount));
  }

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      conversationId,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Unable to generate schema.");
  }

  return data;
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}
