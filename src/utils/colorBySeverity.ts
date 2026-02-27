export const colorBySeverity = (severity: number) => {
  return severity > 120
    ? '#d32f2f'
    : severity > 70 && severity <= 120
    ? '#f57c00'
    : severity > 30 && severity <= 70
    ? '#fdd835'
    : '#4caf50';
};
