
import React from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Chip,
} from "@mui/material";

import {
  SCHEDULE_TYPE,
  WEEK_DAYS,
  MONTH_DATES,
} from "../../constant/taskConstants.js";

const ScheduleFields = ({
  scheduleType,
  scheduleDays = [],
  scheduleDates = [],
  onChange,
  disabled = false,
}) => {
  const handleScheduleTypeChange = (event) => {
    const type = event.target.value;

    onChange("scheduleType", type);

    if (type !== SCHEDULE_TYPE.WEEKLY) {
      onChange("scheduleDays", []);
    }

    if (type !== SCHEDULE_TYPE.MONTHLY) {
      onChange("scheduleDates", []);
    }
  };

  const handleDayChange = (day, checked) => {
    const updatedDays = checked
      ? [...scheduleDays, day]
      : scheduleDays.filter((item) => Number(item) !== day);

    onChange("scheduleDays", updatedDays);
  };

  const handleDateChange = (date, checked) => {
    const updatedDates = checked
      ? [...scheduleDates, date]
      : scheduleDates.filter((item) => Number(item) !== date);

    onChange("scheduleDates", updatedDates);
  };

  return (
    <Box>
      <TextField
        select
        fullWidth
        size="small"
        label="Schedule Type"
        value={scheduleType || SCHEDULE_TYPE.DAILY}
        onChange={handleScheduleTypeChange}
        disabled={disabled}
        sx={{ mb: 2 }}
      >
        <MenuItem value={SCHEDULE_TYPE.DAILY}>
          Daily - Every Working Day
        </MenuItem>

        <MenuItem value={SCHEDULE_TYPE.WEEKLY}>
          Weekly - Selected Weekdays
        </MenuItem>

        <MenuItem value={SCHEDULE_TYPE.MONTHLY}>
          Monthly - Selected Dates
        </MenuItem>
      </TextField>

      {scheduleType === SCHEDULE_TYPE.WEEKLY && (
        <Box mb={2}>
          <Typography variant="subtitle2" fontWeight={600} mb={1}>
            Select Weekdays
          </Typography>

          <FormGroup row>
            {WEEK_DAYS.map((day) => (
              <FormControlLabel
                key={day.value}
                control={
                  <Checkbox
                    size="small"
                    checked={scheduleDays.some(
                      (item) => Number(item) === day.value
                    )}
                    onChange={(event) =>
                      handleDayChange(day.value, event.target.checked)
                    }
                    disabled={disabled}
                  />
                }
                label={day.label}
              />
            ))}
          </FormGroup>
        </Box>
      )}

      {scheduleType === SCHEDULE_TYPE.MONTHLY && (
        <Box mb={2}>
          <Typography variant="subtitle2" fontWeight={600} mb={1}>
            Select Month Dates
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Selected dates will repeat every month. If a date does not exist
            in a month, the task will appear on that month's last day.
          </Typography>

          <Box
            display="flex"
            flexWrap="wrap"
            gap={1}
            mt={1.5}
          >
            {MONTH_DATES.map((date) => {
              const selected = scheduleDates.some(
                (item) => Number(item) === date
              );

              return (
                <Chip
                  key={date}
                  label={date}
                  clickable={!disabled}
                  color={selected ? "primary" : "default"}
                  variant={selected ? "filled" : "outlined"}
                  onClick={() =>
                    !disabled && handleDateChange(date, !selected)
                  }
                />
              );
            })}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default ScheduleFields;
