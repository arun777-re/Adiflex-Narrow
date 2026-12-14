
export const isTaskActive = (value) =>
  value === true || value === "TRUE" || value === "true";

export const formatDate = (value) => {
  if (!value) return "--";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN");
};

export const getScheduleLabel = (task) => {
  const type = task?.schedule_type || "DAILY";

  if (type === "WEEKLY") {
    const days = (task.schedule_days || [])
      .map(Number)
      .sort((a, b) => a - b);

    return days.length
      ? `Weekly (${days.join(", ")})`
      : "Weekly";
  }

  if (type === "MONTHLY") {
    const dates = (task.schedule_dates || [])
      .map(Number)
      .sort((a, b) => a - b);

    return dates.length
      ? `Monthly (${dates.join(", ")})`
      : "Monthly";
  }

  return "Every Working Day";
};
