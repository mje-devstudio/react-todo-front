export interface Todo {
  _id: string;
  title: string;
  content: string;
  completed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface TodoPayload {
  title: string;
  content: string;
  completed: boolean;
}
