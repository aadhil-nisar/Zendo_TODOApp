import React from 'react';
import styles from './FilterBar.module.css';

export default function FilterBar({ filter, onFilter, stats }) {
  const tabs = [
    { key: 'all', label: 'All', count: stats.total },
    { key: 'active', label: 'Active', count: stats.active },
    { key: 'completed', label: 'Completed', count: stats.completed }
  ];

  return (
    <div className={styles.bar}>
      <nav className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`${styles.tab} ${filter.status === tab.key ? styles.active : ''}`}
            onClick={() => onFilter({ ...filter, status: tab.key })}
          >
            {tab.label}
            <span className={styles.count}>{tab.count}</span>
          </button>
        ))}
      </nav>

      <div className={styles.right}>
        {stats.high_priority > 0 && (
          <span className={styles.urgent}>⚠ {stats.high_priority} urgent</span>
        )}

        <select
          className={styles.sort}
          value={filter.priority || ''}
          onChange={(e) =>
            onFilter({ ...filter, priority: e.target.value || '' })
          }
        >
          <option value="">All priorities</option>
          <option value="high">High only</option>
          <option value="medium">Medium only</option>
          <option value="low">Low only</option>
        </select>
      </div>
    </div>
  );
}