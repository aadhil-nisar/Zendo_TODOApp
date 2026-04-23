import React, { useState } from 'react';
import styles from './AddTodo.module.css';

const EMPTY = {
  title: '',
  description: '',
  priority: 'medium',
  due_date: ''
};

const AddTodo = ({ onAdd }) => {
  const [form, setForm] = useState(EMPTY);
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors({});
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Task title is required';
    if (form.title.trim().length > 200) e.title = 'Maximum 200 characters';
    if (form.description.length > 1000) e.description = 'Maximum 1000 characters';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const eMap = validate();
    if (Object.keys(eMap).length) {
      setErrors(eMap);
      return;
    }

    setSubmitting(true);
    const result = await onAdd({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      due_date: form.due_date || null
    });
    setSubmitting(false);

    if (result.success) {
      setForm(EMPTY);
      setExpanded(false);
      setErrors({});
    } else {
      setErrors({ server: result.message });
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.top}>
        <div className={styles.inputWrap}>
          <input
            className={`${styles.titleInput} ${errors.title ? styles.hasError : ''}`}
            type="text"
            placeholder="What’s your next important task?"
            value={form.title}
            onFocus={() => setExpanded(true)}
            onChange={(e) => {
              setField('title', e.target.value);
              if (e.target.value.trim()) setExpanded(true);
            }}
            maxLength={201}
          />
        </div>

        <button
          className={styles.submitBtn}
          type="submit"
          disabled={submitting || !form.title.trim()}
        >
          {submitting ? <span className={styles.spinner} /> : 'Add Task'}
        </button>
      </div>

      {errors.title && <p className={styles.errorMsg}>{errors.title}</p>}
      {errors.server && <p className={styles.errorMsg}>{errors.server}</p>}

      <div className={`${styles.expandArea} ${expanded ? styles.open : ''}`}>
        <textarea
          className={`${styles.descInput} ${errors.description ? styles.hasError : ''}`}
          placeholder="Add a short description..."
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          rows={4}
        />

        <div className={styles.metaRow}>
          <div className={styles.field}>
            <label className={styles.label}>Priority</label>
            <select
              className={`${styles.select} ${styles[form.priority]}`}
              value={form.priority}
              onChange={(e) => setField('priority', e.target.value)}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Due Date</label>
            <input
              className={styles.dateInput}
              type="date"
              value={form.due_date}
              onChange={(e) => setField('due_date', e.target.value)}
            />
          </div>
        </div>

        {errors.description && <p className={styles.errorMsg}>{errors.description}</p>}

        <div className={styles.footer}>
          <span className={styles.helper}>{form.title.length}/200</span>
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setExpanded(false)}
          >
            Collapse
          </button>
        </div>
      </div>
    </form>
  );
};

export default AddTodo;