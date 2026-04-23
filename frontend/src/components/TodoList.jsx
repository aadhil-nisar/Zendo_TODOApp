import React, { useMemo, useState } from 'react';
import TodoItem from './TodoItem';
import styles from './TodoList.module.css';

const FILTERS = ['all', 'active', 'completed'];

const TodoList = ({ todos, loading, onToggle, onUpdate, onDelete }) => {
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => ({
    all: todos.length,
    active: todos.filter((t) => t.status !== 'completed').length,
    completed: todos.filter((t) => t.status === 'completed').length
  }), [todos]);

  const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => t.status !== 'completed');
    if (filter === 'completed') return todos.filter((t) => t.status === 'completed');
    return todos;
  }, [todos, filter]);

  if (loading) {
    return (
      <div className={styles.skeletons}>
        {[1, 2, 3].map((n) => <div key={n} className={styles.skeleton} />)}
      </div>
    );
  }

  return (
    <section className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {FILTERS.map((tab) => (
            <button
              key={tab}
              className={`${styles.tab} ${filter === tab ? styles.active : ''}`}
              onClick={() => setFilter(tab)}
            >
              <span>{tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
              <span className={styles.count}>{counts[tab]}</span>
            </button>
          ))}
        </div>

        <div className={styles.legend}>
          <span><i className={`${styles.dot} ${styles.high}`}></i> High</span>
          <span><i className={`${styles.dot} ${styles.medium}`}></i> Medium</span>
          <span><i className={`${styles.dot} ${styles.low}`}></i> Low</span>
        </div>
      </div>

      {!filteredTodos.length ? (
        <div className={styles.empty}>
          <div className={styles.emptyOrb}></div>
          <h3>No tasks here</h3>
          <p>
            {filter === 'all'
              ? 'Create a task above to get started.'
              : `No ${filter} tasks right now.`}
          </p>
        </div>
      ) : (
        <ul className={styles.list}>
          {filteredTodos.map((todo, i) => (
            <li key={todo._id} style={{ animationDelay: `${i * 40}ms` }}>
              <TodoItem
                todo={todo}
                onToggle={onToggle}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TodoList;