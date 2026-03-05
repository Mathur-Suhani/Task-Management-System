import React from 'react';
import { Typography, Box, Paper } from '@mui/material';

const Home = ({ user }) => {
  if (!user) return null;

  return (
    <Box sx={{ textAlign: 'center', mt: 5 }}>
      <Typography variant="h4" gutterBottom>
        Welcome to the Task Management System
      </Typography>

      <Typography variant="h6" sx={{ mb: 2 }}>
        Hello, {user.name}!
      </Typography>

      {user.role === 'admin' && (
        <Paper elevation={3} sx={{ p: 3, mt: 2, mx: 'auto', width: 'fit-content' }}>
          <Typography>
            You are logged in as <strong>Admin</strong>. You can view and manage <strong>Coordinator</strong> and assign tasks.
          </Typography>
        </Paper>
      )}

      {user.role === 'user' && (
        <Paper elevation={3} sx={{ p: 3, mt: 2, mx: 'auto', width: 'fit-content' }}>
          <Typography>
            You are logged in as a <strong>Team Member</strong>. You can view your tasks from the <strong>Members</strong> section.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default Home;
