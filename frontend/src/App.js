import logo from './assets/logo.png';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTodos } from './hooks/useTodos';
import AddTodo from './components/AddTodo';
import TodoList from './components/TodoList';
import Toast from './components/Toast';
import styles from './App.module.css';

function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function parseDueDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(`${dateStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatLongDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

function getDaysLeftLabel(date) {
  const today = startOfDay(new Date());
  const target = startOfDay(date);
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return '1 day left';
  return `${diff} days left`;
}

function getPriorityColor(priority) {
  if (priority === 'high') return 'var(--priority-high)';
  if (priority === 'medium') return 'var(--priority-medium)';
  return 'var(--priority-low)';
}

function buildCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const firstWeekday = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const days = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    const day = prevMonthDays - firstWeekday + i + 1;
    const date = new Date(year, month - 1, day);
    days.push({
      day,
      inCurrentMonth: false,
      dateKey: formatISODate(date)
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    days.push({
      day,
      inCurrentMonth: true,
      dateKey: formatISODate(date)
    });
  }

  while (days.length < 35) {
    const day = days.length - (firstWeekday + daysInMonth) + 1;
    const date = new Date(year, month + 1, day);
    days.push({
      day,
      inCurrentMonth: false,
      dateKey: formatISODate(date)
    });
  }

  return days;
}

function App() {
  const {
    todos,
    loading,
    error,
    clearError,
    addTodo,
    updateTodo,
    toggleDone,
    deleteTodo
  } = useTodos();

  const [toast, setToast] = useState(null);
  const [calendarDate, setCalendarDate] = useState(() => startOfDay(new Date()));
  const [hoveredDateKey, setHoveredDateKey] = useState(null);
  const [selectedDateKey, setSelectedDateKey] = useState(null);

  const showToast = useCallback((message, type = 'error') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (error) {
      showToast(error);
      clearError();
    }
  }, [error, clearError, showToast]);

  const normalizedTodos = useMemo(() => {
    return todos.map((todo) => ({
      ...todo,
      status: todo.status || (todo.done ? 'completed' : 'active'),
      priority: todo.priority || 'medium',
      due_date: todo.due_date || null
    }));
  }, [todos]);

  const stats = useMemo(() => {
    const total = normalizedTodos.length;
    const completed = normalizedTodos.filter((t) => t.status === 'completed').length;
    const active = total - completed;
    const high = normalizedTodos.filter(
      (t) => t.priority === 'high' && t.status !== 'completed'
    ).length;
    return { total, completed, active, high };
  }, [normalizedTodos]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const currentMonth = calendarDate.getMonth();
  const currentYear = calendarDate.getFullYear();

  const tasksWithDates = useMemo(() => {
    return normalizedTodos
      .filter((todo) => todo.due_date && todo.status !== 'completed')
      .map((todo) => {
        const dueDateObj = parseDueDate(todo.due_date);
        return {
          ...todo,
          dueDateObj
        };
      })
      .filter((todo) => todo.dueDateObj);
  }, [normalizedTodos]);

  const upcomingTask = useMemo(() => {
    return (
      tasksWithDates
        .filter(
          (todo) => todo.status !== 'completed' && startOfDay(todo.dueDateObj) >= today
        )
        .sort((a, b) => a.dueDateObj - b.dueDateObj)[0] || null
    );
  }, [tasksWithDates, today]);

  const tasksByDate = useMemo(() => {
    const map = {};

    tasksWithDates.forEach((task) => {
      if (!map[task.due_date]) map[task.due_date] = [];
      map[task.due_date].push(task);
    });

    Object.keys(map).forEach((key) => {
      map[key].sort((a, b) => {
        const priorityWeight = { high: 0, medium: 1, low: 2 };
        const dateDiff = a.dueDateObj - b.dueDateObj;
        if (dateDiff !== 0) return dateDiff;
        return priorityWeight[a.priority] - priorityWeight[b.priority];
      });
    });

    return map;
  }, [tasksWithDates]);

  const taskDotsByDate = useMemo(() => {
    const map = {};

    tasksWithDates.forEach((todo) => {
      const due = todo.dueDateObj;
      if (!due) return;
      if (due.getMonth() !== currentMonth || due.getFullYear() !== currentYear) return;

      const key = todo.due_date;
      if (!map[key]) map[key] = [];

      const color = getPriorityColor(todo.priority);
      if (!map[key].includes(color)) {
        map[key].push(color);
      }
    });

    return map;
  }, [tasksWithDates, currentMonth, currentYear]);

  const effectiveDateKey = hoveredDateKey || selectedDateKey || upcomingTask?.due_date || null;

  const visibleTask = useMemo(() => {
    if (effectiveDateKey && tasksByDate[effectiveDateKey]?.length) {
      return tasksByDate[effectiveDateKey][0];
    }
    return upcomingTask;
  }, [effectiveDateKey, tasksByDate, upcomingTask]);

  const calendarDays = useMemo(
    () => buildCalendarDays(currentYear, currentMonth),
    [currentYear, currentMonth]
  );

  const handlePrevMonth = () => {
    setCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setHoveredDateKey(null);
    setSelectedDateKey(null);
  };

  const handleNextMonth = () => {
    setCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setHoveredDateKey(null);
    setSelectedDateKey(null);
  };

  const handleAdd = async (payload) => {
    const result = await addTodo(payload);
    if (!result.success) showToast(result.message);
    else showToast('Task added', 'success');
    return result;
  };

  const handleUpdate = async (id, payload) => {
    const result = await updateTodo(id, payload);
    if (!result.success) showToast(result.message);
    else showToast('Task updated', 'success');
    return result;
  };

  const handleToggle = async (id) => {
    await toggleDone(id);
  };

  const handleDelete = async (id) => {
    await deleteTodo(id);
    showToast('Task deleted', 'success');
  };

  const monthLabel = calendarDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className={styles.app}>
      <div className={styles.shell}>
        <header className={styles.hero}>
          <div className={styles.heroText}>
            <div className={styles.logoWrapper}>
              <img src={logo} alt="Zendo logo" className={styles.logoImg} />

              <div className={styles.logoTextGroup}>
                <h1 className={styles.logoTitle}>Zendo</h1>
                <span className={styles.logoTag}>Plan with clarity</span>
              </div>
            </div>

            <h1 className={styles.title}>
              Turn your tasks into
              <span className={styles.titleAccent}> calm progress.</span>
            </h1>

            <p className={styles.subtitle}>
              A cleaner workspace to capture, prioritize, and complete what matters
              without the clutter.
            </p>

            <div className={styles.heroActions}>
              <button
                className={styles.primaryCta}
                type="button"
                onClick={() => {
                  const el = document.getElementById('task-board');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Start organizing
              </button>

              <div className={styles.reviewBadge}>
                <span>{stats.total} tasks in your workspace</span>
              </div>
            </div>

            <div className={styles.statsRow}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>All Tasks</span>
                <strong className={styles.statValue}>{stats.total}</strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Active</span>
                <strong className={styles.statValue}>{stats.active}</strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Completed</span>
                <strong className={styles.statValue}>{stats.completed}</strong>
              </div>

              <div className={`${styles.statCard} ${styles.accentStat}`}>
                <span className={styles.statLabel}>High Priority</span>
                <strong className={styles.statValue}>{stats.high}</strong>
              </div>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.calendarShell}>
              <div className={styles.calendarGlow}></div>

              <div className={styles.monthCard}>
                <div className={styles.calendarDots}>
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div className={styles.monthTop}>
                  <h3>{monthLabel}</h3>
                  <div className={styles.monthNav}>
                    <button type="button" onClick={handlePrevMonth}>
                      ‹
                    </button>
                    <button type="button" onClick={handleNextMonth}>
                      ›
                    </button>
                  </div>
                </div>

                <div className={styles.monthWeekdays}>
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>

                <div className={styles.monthGrid}>
                  {calendarDays.map((item, index) => {
                    const isToday = item.dateKey === formatISODate(today);
                    const dots = item.dateKey ? taskDotsByDate[item.dateKey] || [] : [];
                    const tasksForDate =
                      item.dateKey && tasksByDate[item.dateKey]?.length
                        ? tasksByDate[item.dateKey]
                        : [];

                    const firstTaskForDate = tasksForDate.length > 0 ? tasksForDate[0] : null;

                    const isHovered = hoveredDateKey === item.dateKey;
                    const isSelected = selectedDateKey === item.dateKey;
                    const isFallbackDate =
                      !hoveredDateKey &&
                      !selectedDateKey &&
                      upcomingTask?.due_date === item.dateKey;

                    const isActive = isHovered || isSelected || isFallbackDate;

                    const showBubble =
                      Boolean(firstTaskForDate) &&
                      Boolean(visibleTask) &&
                      isActive &&
                      visibleTask.due_date === item.dateKey;

                    return (
                      <div
                        key={`${item.day}-${index}`}
                        className={`${styles.dayCell} ${
                          item.inCurrentMonth ? '' : styles.dayMuted
                        } ${isToday ? styles.dayToday : ''} ${
                          isActive ? styles.dayUpcoming : ''
                        }`}
                        onMouseEnter={() => {
                          if (firstTaskForDate) setHoveredDateKey(item.dateKey);
                        }}
                        onMouseLeave={() => {
                          setHoveredDateKey(null);
                        }}
                        onClick={() => {
                          if (firstTaskForDate) {
                            setSelectedDateKey(item.dateKey);
                          } else {
                            setSelectedDateKey(null);
                          }
                        }}
                      >
                        <span className={styles.dayNumber}>{item.day}</span>

                        {dots.length > 0 && (
                          <div className={styles.dayDots}>
                            {dots.slice(0, 3).map((color, i) => (
                              <i key={`${color}-${i}`} style={{ backgroundColor: color }} />
                            ))}
                          </div>
                        )}

                        {showBubble && (
                          <div
                            className={`${styles.closestTaskChip} ${
                              index >= 28
                                ? styles.closestTaskChipTop
                                : styles.closestTaskChipBottom
                            }`}
                          >
                            <strong>{visibleTask.title}</strong>
                            <span>{getDaysLeftLabel(visibleTask.dueDateObj)}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {visibleTask ? (
                  <div className={styles.upcomingSummary}>
                    <div className={styles.upcomingLabel}>
                      {hoveredDateKey && tasksByDate[hoveredDateKey]?.length
                        ? 'Hovered task'
                        : selectedDateKey && tasksByDate[selectedDateKey]?.length
                        ? 'Selected task'
                        : 'Closest upcoming task'}
                    </div>
                    <div className={styles.upcomingTitle}>{visibleTask.title}</div>
                    <div className={styles.upcomingMeta}>
                      <span>{formatLongDate(visibleTask.dueDateObj)}</span>
                      <span>{getDaysLeftLabel(visibleTask.dueDateObj)}</span>
                    </div>
                  </div>
                ) : (
                  <div className={styles.upcomingSummaryEmpty}>
                    No upcoming dated tasks right now.
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <section id="task-board" className={styles.board}>
          <div className={styles.boardTop}>
            <div>
              <h2 className={styles.boardTitle}>Task Board</h2>
              <p className={styles.boardText}>
                Stay focused with a clean, beautifully organized task flow.
              </p>
            </div>
          </div>

          <AddTodo onAdd={handleAdd} />

          <TodoList
            todos={normalizedTodos}
            loading={loading}
            onToggle={handleToggle}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </section>
      </div>

    <footer className={styles.footerSingle}>
      <span>
        © {new Date().getFullYear()} Zendo • Built for focus • 
        <a href="#"> Privacy</a> • 
        <a href="#"> Terms</a> • 
        <a href="#"> Guide</a>
      </span>
    </footer>

      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;