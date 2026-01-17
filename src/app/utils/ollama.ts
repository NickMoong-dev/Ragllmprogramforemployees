
export interface OllamaConfig {
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OllamaResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
}

// Helper to determine the API URL
const getApiUrl = (baseUrl: string, endpoint: string): string => {
  // If the user is using the default localhost port (11434), use the Vite proxy to avoid CORS
  // The proxy is configured in vite.config.ts to forward /api/ollama -> http://localhost:11434/api
  if (baseUrl.includes('localhost:11434') || baseUrl === 'http://localhost:11434') {
    return `/api/ollama/${endpoint}`;
  }

  // Otherwise, try to connect directly (requires CORS on the server)
  // Ensure no double slashes if baseUrl ends with /
  const cleanBaseUrl = baseUrl.replace(/\/$/, '');
  return `${cleanBaseUrl}/api/${endpoint}`;
};

export const checkConnection = async (baseUrl: string): Promise<boolean> => {
  try {
    const url = getApiUrl(baseUrl, 'tags');
    const response = await fetch(url, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('Ollama connection failed:', error);
    return false;
  }
};

export const generateResponse = async (
  messages: ChatMessage[],
  config: OllamaConfig
): Promise<string> => {
  try {
    const url = getApiUrl(config.baseUrl, 'chat');

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: false, // For simplicity in this implementation, we use non-streaming
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    const data: OllamaResponse = await response.json();
    return data.message.content;
  } catch (error) {
    console.error('Failed to generate response:', error);
    throw error;
  }
};
