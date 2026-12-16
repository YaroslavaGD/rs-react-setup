import { useEffect, useState } from 'react';

function readFromStorage<T>(key: string, initialValue: T): T {
  try {
    const saved = localStorage.getItem(key);

    return saved ? (JSON.parse(saved) as T) : initialValue;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readFromStorage(key, initialValue));

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
