import { useState, useEffect, useCallback } from 'react';
import { todoService } from '../services/todoService';

export const useTodos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const clearError = () => setError(null);

  const normalizeTodo = (todo) => ({
    ...todo,
    status: todo.status || (todo.done ? 'completed' : 'active'),
    priority: todo.priority || 'medium',
    due_date: todo.due_date || null
  });

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await todoService.getAll();
      setTodos((res.data || []).map(normalizeTodo));
    } catch (err) {
      setError(err.message || 'Failed to load todos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (payload) => {
    try {
      const res = await todoService.create(payload);
      setTodos((prev) => [normalizeTodo(res.data), ...prev]);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const updateTodo = async (id, payload) => {
    try {
      const res = await todoService.update(id, payload);
      setTodos((prev) =>
        prev.map((t) => (t._id === id ? normalizeTodo(res.data) : t))
      );
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const toggleDone = async (id) => {
    try {
      const res = await todoService.toggleDone(id);
      setTodos((prev) =>
        prev.map((t) => (t._id === id ? normalizeTodo(res.data) : t))
      );
    } catch (err) {
      setError(err.message || 'Failed to update task');
    }
  };

  const deleteTodo = async (id) => {
    try {
      await todoService.delete(id);
      setTodos((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  return {
    todos,
    loading,
    error,
    clearError,
    addTodo,
    updateTodo,
    toggleDone,
    deleteTodo,
    refetch: fetchTodos
  };
};