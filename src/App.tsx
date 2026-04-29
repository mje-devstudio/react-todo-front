import { useCallback, useEffect, useMemo, useState } from 'react';

import './App.css';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { todoApi } from './lib/todoApi';
import type { Todo, TodoPayload } from './types/todo';

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyTodoId, setBusyTodoId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const completedCount = useMemo(
    () => todos.filter((todo) => todo.completed).length,
    [todos],
  );

  const fetchTodos = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage('');
      const data = await todoApi.getTodos();
      setTodos(data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '할일 목록을 불러오지 못했습니다.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchTodos();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fetchTodos]);

  const handleCreate = useCallback(async (payload: TodoPayload) => {
    try {
      setIsSubmitting(true);
      setErrorMessage('');
      const createdTodo = await todoApi.createTodo(payload);
      setTodos((current) => [createdTodo, ...current]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '할일을 추가하지 못했습니다.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleUpdate = useCallback(
    async (payload: TodoPayload) => {
      if (!editingTodo) {
        return;
      }

      try {
        setIsSubmitting(true);
        setErrorMessage('');
        const updatedTodo = await todoApi.updateTodo(editingTodo._id, payload);
        setTodos((current) =>
          current.map((todo) => (todo._id === updatedTodo._id ? updatedTodo : todo)),
        );
        setEditingTodo(null);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : '할일을 수정하지 못했습니다.',
        );
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingTodo],
  );

  const handleDelete = useCallback(async (todoId: string) => {
    try {
      setBusyTodoId(todoId);
      setErrorMessage('');
      await todoApi.deleteTodo(todoId);
      setTodos((current) => current.filter((todo) => todo._id !== todoId));
      setEditingTodo((current) => (current?._id === todoId ? null : current));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '할일을 삭제하지 못했습니다.',
      );
    } finally {
      setBusyTodoId(null);
    }
  }, []);

  const handleToggleCompleted = useCallback(async (todo: Todo) => {
    try {
      setBusyTodoId(todo._id);
      setErrorMessage('');
      const updatedTodo = await todoApi.updateTodo(todo._id, {
        title: todo.title,
        content: todo.content,
        completed: !todo.completed,
      });

      setTodos((current) =>
        current.map((item) => (item._id === updatedTodo._id ? updatedTodo : item)),
      );
      setEditingTodo((current) =>
        current?._id === updatedTodo._id ? updatedTodo : current,
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '완료 상태를 변경하지 못했습니다.',
      );
    } finally {
      setBusyTodoId(null);
    }
  }, []);

  return (
    <main className="app-shell">
      <section className="hero-section">
        <div>
          <p className="eyebrow">Todo CRUD App</p>
          <h1>할일을 추가하고, 수정하고, 삭제하세요.</h1>
          <p className="hero-description">
            Express API와 연결되는 간단한 할일 관리 앱입니다. 완료 상태 변경도
            바로 반영됩니다.
          </p>
        </div>

        <div className="summary-card">
          <strong>{todos.length}</strong>
          <span>전체 할일</span>
          <strong>{completedCount}</strong>
          <span>완료된 할일</span>
        </div>
      </section>

      {errorMessage ? <p className="page-error">{errorMessage}</p> : null}

      <section className="content-grid">
        <TodoForm
          key={editingTodo?._id ?? 'create'}
          mode={editingTodo ? 'edit' : 'create'}
          initialTodo={editingTodo ?? undefined}
          isSubmitting={isSubmitting}
          onSubmit={editingTodo ? handleUpdate : handleCreate}
          onCancelEdit={() => setEditingTodo(null)}
        />

        <section className="list-panel">
          <div className="list-heading">
            <div>
              <h2>할일 목록</h2>
              <p>최신 등록순으로 정렬됩니다.</p>
            </div>
            <button
              className="ghost-button"
              type="button"
              onClick={() => void fetchTodos()}
              disabled={isLoading}
            >
              새로고침
            </button>
          </div>

          {isLoading ? (
            <div className="empty-state">
              <h2>불러오는 중...</h2>
              <p>서버에서 할일 목록을 가져오고 있습니다.</p>
            </div>
          ) : (
            <TodoList
              todos={todos}
              busyTodoId={busyTodoId}
              onEdit={setEditingTodo}
              onDelete={handleDelete}
              onToggleCompleted={handleToggleCompleted}
            />
          )}
        </section>
      </section>
    </main>
  );
}

export default App;
