import React, { useState } from 'react';
import styles from './TodoItem.module.css';

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low'
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateStr, status) {
  if (!dateStr || status === 'completed') return false;
  return new Date(`${dateStr}T00:00:00`) < new Date(new Date().toDateString());
}

const TodoItem = ({ todo, onToggle, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    title: todo.title,
    description: todo.description || '',
    priority: todo.priority || 'medium',
    due_date: todo.due_date || ''
  });

  const overdue = isOverdue(todo.due_date, todo.status);

  const save = async () => {
    if (!form.title.trim()) return;
    const result = await onUpdate(todo._id, {
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      due_date: form.due_date || null
    });
    if (result.success) setEditing(false);
  };

  if (editing) {
    return (
      <div className={`${styles.item} ${styles.editing}`}>
        <div className={styles.editBody}>
          <input
            className={styles.editInput}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className={styles.editTextarea}
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className={styles.editGrid}>
            <select
              className={`${styles.editSelect} ${styles[form.priority]}`}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <input
              className={styles.editDate}
              type="date"
              value={form.due_date}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            />
          </div>

          <div className={styles.editActions}>
            <button className={styles.ghostBtn} onClick={() => setEditing(false)}>
              Cancel
            </button>
            <button className={styles.primaryBtn} onClick={save}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${styles.item} ${styles[todo.priority]} ${todo.status === 'completed' ? styles.done : ''}`}
    >
      <button
        className={`${styles.checkbox} ${todo.status === 'completed' ? styles.checked : ''}`}
        onClick={() => onToggle(todo._id)}
      >
        {todo.status === 'completed' ? '✓' : ''}
      </button>

      <div className={styles.content}>
        <div className={styles.topRow}>
          <h3 className={styles.title}>{todo.title}</h3>
          <span className={`${styles.priorityBadge} ${styles[`badge_${todo.priority}`]}`}>
            {PRIORITY_LABELS[todo.priority]}
          </span>
        </div>

        {todo.description && (
          <p className={styles.description}>{todo.description}</p>
        )}

        <div className={styles.meta}>
          {todo.due_date && (
            <span className={`${styles.metaPill} ${overdue ? styles.overdue : ''}`}>
              {overdue ? '⚠ Overdue' : `Due ${formatDate(todo.due_date)}`}
            </span>
          )}
          <span className={styles.metaPill}>
            {todo.status === 'completed' ? 'Completed' : 'Active'}
          </span>
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.iconBtn} onClick={() => setEditing(true)}>✎</button>
        <button className={`${styles.iconBtn} ${styles.deleteBtn}`} onClick={() => onDelete(todo._id)}>✕</button>
      </div>
    </div>
  );
};

export default TodoItem;