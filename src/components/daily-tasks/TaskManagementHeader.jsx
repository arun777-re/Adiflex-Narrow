
import React from "react";
import { Box, Typography, Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import AssessmentIcon from "@mui/icons-material/Assessment";

const TaskManagementHeader = ({
  onCreateTask,
  onOpenScoreCard,
  onOpenAllScoreCard,
}) => {
  return (
    <Box
      display="flex"
      justifyContent="space-between"
      alignItems={{ xs: "flex-start", sm: "center" }}
      flexDirection={{ xs: "column", sm: "row" }}
      gap={2}
      mb={3}
    >
      <Box>
        <Typography variant="h5" fontWeight={700}>
          Task Management
        </Typography>

        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Manage daily, weekly, monthly and delegation tasks.
        </Typography>
      </Box>

      <Stack direction="row" spacing={1} flexWrap="wrap">
        <Button
          variant="outlined"
          startIcon={<AssessmentIcon />}
          onClick={onOpenScoreCard}
        >
          View Score Card
        </Button>

        <Button
          variant="outlined"
          startIcon={<AssessmentIcon />}
          onClick={onOpenAllScoreCard}
        >
          View All Score Card
        </Button>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={onCreateTask}
        >
          Create Task
        </Button>
      </Stack>
    </Box>
  );
};

export default TaskManagementHeader;
