export const formatTimeValue = (key: string, value: any): string => {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'object') return JSON.stringify(value);
  if (key.includes('time') || key.includes('timestamp') || key === 'ts') {
    try {
      if (typeof value === 'number') {
        return new Date(value).toLocaleString();
      }
    } catch {
      return String(value);
    }
  }
  return String(value);
};
