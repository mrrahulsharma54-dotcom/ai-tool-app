export async function generateAIResponse(systemPrompt: string, userInput: string, outputType: 'text' | 'image' = 'text'): Promise<string> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ systemPrompt, userInput, outputType }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to generate response from server');
  }

  const data = await response.json();
  return data.output;
}
