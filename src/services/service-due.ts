export function calculateServiceDueDate(referenceDate: Date) {
  const due = new Date(referenceDate);
  due.setMonth(due.getMonth() + 6);
  return due;
}
