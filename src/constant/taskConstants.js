
export const TASK_TYPE = {
  DAILY: "daily_task",
  DELEGATION: "delegation_task",
};

export const SCHEDULE_TYPE = {
  DAILY: "DAILY",
  WEEKLY: "WEEKLY",
  MONTHLY: "MONTHLY",
};

export const WEEK_DAYS = [
  { label: "Monday", value: 1 },
  { label: "Tuesday", value: 2 },
  { label: "Wednesday", value: 3 },
  { label: "Thursday", value: 4 },
  { label: "Friday", value: 5 },
  { label: "Saturday", value: 6 },
  { label: "Sunday", value: 7 },
];

export const MONTH_DATES = Array.from(
  { length: 31 },
  (_, index) => index + 1
);

export const INITIAL_FORM = {
  taskType: TASK_TYPE.DAILY,
  description: "",
  assignedTo: "",
  department: "",
  dueDate: "",
  scheduleType: SCHEDULE_TYPE.DAILY,
  scheduleDays: [],
  scheduleDates: [],
};
