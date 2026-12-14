
import React from "react";
import { Grid, Paper, Typography, Box } from "@mui/material";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PauseCircleIcon from "@mui/icons-material/PauseCircle";

const TaskStatsCards = ({
  totalTasks = 0,
  activeTasks = 0,
  inactiveTasks = 0,
}) => {
  const stats = [
    {
      title: "Total Tasks",
      value: totalTasks,
      icon: <AssignmentIcon />,
      color: "#1976d2",
      background: "#e3f2fd",
    },
    {
      title: "Active Tasks",
      value: activeTasks,
      icon: <CheckCircleIcon />,
      color: "#2e7d32",
      background: "#e8f5e9",
    },
    {
      title: "Inactive Tasks",
      value: inactiveTasks,
      icon: <PauseCircleIcon />,
      color: "#ed6c02",
      background: "#fff3e0",
    },
  ];

  return (
    <Grid container spacing={2} mb={3}>
      {stats.map((stat) => (
        <Grid item xs={12} sm={4} key={stat.title}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: stat.color,
                  backgroundColor: stat.background,
                }}
              >
                {stat.icon}
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.title}
                </Typography>

                <Typography variant="h5" fontWeight={700}>
                  {stat.value}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>
      ))}
    </Grid>
  );
};

export default TaskStatsCards;
