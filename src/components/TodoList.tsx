import type { Todo } from '../types/todo';

interface TodoListProps {
  todos: Todo[];
  busyTodoId: string | null;
  onEdit: (todo: Todo) => void;
  onDelete: (todoId: string) => Promise<void>;
  onToggleCompleted: (todo: Todo) => Promise<void>;
}

export function TodoList({
  todos,
  busyTodoId,
  onEdit,
  onDelete,
  onToggleCompleted,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <h2>등록된 할일이 없습니다.</h2>
        <p>왼쪽 폼에서 첫 번째 할일을 추가해보세요.</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => {
        const isBusy = busyTodoId === todo._id;

        return (
          <li key={todo._id} className="todo-card">
            <div className="todo-card-header">
              <div>
                <span className={todo.completed ? 'status done' : 'status pending'}>
                  {todo.completed ? '완료' : '진행중'}
                </span>
                <h3>{todo.title}</h3>
              </div>

              <label className="toggle">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => void onToggleCompleted(todo)}
                  disabled={isBusy}
                />
                <span>완료 처리</span>
              </label>
            </div>

            <p className="todo-content">{todo.content}</p>

            <div className="todo-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => onEdit(todo)}
                disabled={isBusy}
              >
                수정
              </button>
              <button
                className="danger-button"
                type="button"
                onClick={() => void onDelete(todo._id)}
                disabled={isBusy}
              >
                {isBusy ? '처리 중...' : '삭제'}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
