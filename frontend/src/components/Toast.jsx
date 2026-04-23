import React, { useEffect } from 'react';
import styles from './Toast.module.css';

const Toast = ({ message, type = 'error', onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className={`${styles.toast} ${styles[type]}`} role="alert" aria-live="assertive">
      <span className={styles.icon}>
        {type === 'error' ? '!' : '✓'}
      </span>
      <p className={styles.msg}>{message}</p>
      <button className={styles.close} onClick={onDismiss} aria-label="Dismiss">×</button>
    </div>
  );
};

export default Toast;
