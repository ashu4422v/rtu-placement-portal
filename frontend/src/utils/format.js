export function formatPackage(lpa) {
  if (lpa === undefined || lpa === null || lpa === '') return 'Not specified';
  const num = Number(lpa);
  if (Number.isNaN(num)) return String(lpa);
  return `₹${num} LPA`;
}

export function formatText(text) {
  if (text === undefined || text === null || String(text).trim() === '') {
    return 'Not specified';
  }
  return String(text).trim();
}