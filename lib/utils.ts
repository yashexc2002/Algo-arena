export { cn } from "cn"

export const getLocalStreakDates = (date = new Date()) => {
  const formatDate = (value: Date) => {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const yesterday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  yesterday.setDate(yesterday.getDate() - 1);

  return {
    today: formatDate(date),
    yesterday: formatDate(yesterday),
  };
};

export const getActiveStreak = (
  currentStreak: number,
  lastSolvedDate: string | undefined,
  date = new Date(),
) => {
  const { today, yesterday } = getLocalStreakDates(date);
  return lastSolvedDate === today || lastSolvedDate === yesterday ? currentStreak : 0;
};
