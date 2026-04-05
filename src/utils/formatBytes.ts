const BYTE_UNITS = ['B', 'KB', 'MB', 'GB'];

export const formatBytes = (value: number) => {
  if (value <= 0) {
    return '0 B';
  }

  const unitIndex = Math.min(Math.floor(Math.log(value) / Math.log(1024)), BYTE_UNITS.length - 1);
  const normalized = value / 1024 ** unitIndex;

  return `${normalized.toFixed(normalized >= 100 || unitIndex === 0 ? 0 : 1)} ${BYTE_UNITS[unitIndex]}`;
};
