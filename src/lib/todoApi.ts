import type { Todo, TodoPayload } from '../types/todo';

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
// const rawApiBaseUrl = import.meta.env.MODE === 'development' ? 'http://localhost:5000' : import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = rawApiBaseUrl && /^https?:\/\//.test(rawApiBaseUrl)
  ? rawApiBaseUrl
  : 'http://localhost:5000';

const TODOS_ENDPOINT = `${API_BASE_URL}/todos`;
console.log(import.meta.env.MODE);
interface ApiErrorResponse {
  message?: string;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ApiErrorResponse;
    if (typeof data.message === 'string' && data.message.trim().length > 0) {
      return data.message;
    }
  } catch {
    // Ignore JSON parse errors and use fallback message below.
  }

  return '요청 처리에 실패했습니다.';
}

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const todoApi = {
  getTodos(): Promise<Todo[]> {
    return request<Todo[]>(TODOS_ENDPOINT);
  },
  createTodo(payload: TodoPayload): Promise<Todo> {
    return request<Todo>(TODOS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateTodo(id: string, payload: TodoPayload): Promise<Todo> {
    return request<Todo>(`${TODOS_ENDPOINT}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteTodo(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`${TODOS_ENDPOINT}/${id}`, {
      method: 'DELETE',
    });
  },
};
