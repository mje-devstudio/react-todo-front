import { useState } from 'react';
import { z } from 'zod';

import type { Todo, TodoPayload } from '../types/todo';

const todoFormSchema = z.object({
  title: z.string().trim().min(1, '제목을 입력해주세요.'),
  content: z.string().trim().min(1, '내용을 입력해주세요.'),
  completed: z.boolean(),
});

interface TodoFormProps {
  mode: 'create' | 'edit';
  initialTodo?: Todo;
  isSubmitting: boolean;
  onSubmit: (payload: TodoPayload) => Promise<void>;
  onCancelEdit?: () => void;
}

interface TodoFormState {
  title: string;
  content: string;
  completed: boolean;
}

function getInitialState(initialTodo?: Todo): TodoFormState {
  return {
    title: initialTodo?.title ?? '',
    content: initialTodo?.content ?? '',
    completed: initialTodo?.completed ?? false,
  };
}

export function TodoForm({
  mode,
  initialTodo,
  isSubmitting,
  onSubmit,
  onCancelEdit,
}: TodoFormProps) {
  const [formState, setFormState] = useState<TodoFormState>(() =>
    getInitialState(initialTodo),
  );
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange =
    (field: keyof TodoFormState) =>
    (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ): void => {
      const value =
        field === 'completed'
          ? (event.target as HTMLInputElement).checked
          : event.target.value;

      setFormState((current) => ({
        ...current,
        [field]: value,
      }));
    };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    const result = todoFormSchema.safeParse(formState);
    if (!result.success) {
      setErrorMessage(result.error.issues[0]?.message ?? '입력값을 확인해주세요.');
      return;
    }

    setErrorMessage('');
    await onSubmit(result.data);

    if (mode === 'create') {
      setFormState(getInitialState());
      setErrorMessage('');
    }
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <h2>{mode === 'create' ? '새 할일 추가' : '할일 수정'}</h2>
          <p>제목과 내용을 입력하고 저장하세요.</p>
        </div>
        {mode === 'edit' && onCancelEdit ? (
          <button
            className="ghost-button"
            type="button"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            수정 취소
          </button>
        ) : null}
      </div>

      <label className="field">
        <span>제목</span>
        <input
          type="text"
          value={formState.title}
          onChange={handleChange('title')}
          placeholder="예: 장보기"
          disabled={isSubmitting}
        />
      </label>

      <label className="field">
        <span>내용</span>
        <textarea
          rows={4}
          value={formState.content}
          onChange={handleChange('content')}
          placeholder="예: 우유, 빵, 과일 사기"
          disabled={isSubmitting}
        />
      </label>

      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={formState.completed}
          onChange={handleChange('completed')}
          disabled={isSubmitting}
        />
        <span>완료된 할일로 저장</span>
      </label>

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <button className="primary-button" type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? '저장 중...'
          : mode === 'create'
            ? '할일 추가'
            : '수정 저장'}
      </button>
    </form>
  );
}
