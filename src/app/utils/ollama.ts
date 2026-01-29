
export interface OllamaConfig {
  provider: 'simulation' | 'ollama';
  endpoint: string;
  model: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const defaultOllamaConfig: OllamaConfig = {
  provider: 'simulation',
  endpoint: 'http://localhost:11434',
  model: 'llama3',
};

export async function checkOllamaConnection(endpoint: string): Promise<boolean> {
  try {
    // Ollama root endpoint usually returns "Ollama is running"
    const response = await fetch(endpoint, {
      method: 'GET',
    });
    return response.ok;
  } catch (error) {
    console.error('Ollama connection check failed:', error);
    return false;
  }
}

export async function generateOllamaResponse(
  config: OllamaConfig,
  messages: ChatMessage[]
): Promise<string> {
  if (config.provider === 'simulation') {
    throw new Error('Using simulation provider');
  }

  const endpoint = `${config.endpoint.replace(/\/$/, '')}/api/chat`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.model,
        messages: messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.message?.content || 'No response content';
  } catch (error) {
    console.error('Ollama generation failed:', error);
    throw error;
  }
}

export function mapMessagesToOllama(messages: { sender: string; text: string }[]): ChatMessage[] {
    return messages.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
    }));
}
