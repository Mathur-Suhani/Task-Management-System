import React, { useState, useEffect } from 'react';
import {
  AppBar, Toolbar, Typography, CssBaseline, Container,
  Avatar, Menu, MenuItem, IconButton
} from '@mui/material';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import Members from './components/Members';
import Coordinator from './components/Coordinator';
import Login from './components/Login';
import Home from './components/Home';
import Signup from './components/Signup';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")) || null);
  const [tasks, setTasks] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);

  const fetchTasks = () => {
    axios.get('http://localhost:3000/tasks').then((res) => setTasks(res.data));
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setAnchorEl(null);
  };

  return (
    <Router>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Kanban Board
          </Typography>
          <nav>
            {!user ? (
              <>
                <Link to="/login" style={navLinkStyle}>Login</Link>
                <Link to="/signup" style={navLinkStyle}>Signup</Link>
              </>
            ) : (
              <>
                <Link to="/home" style={navLinkStyle}>Home</Link>
                {user.role === 'admin' && (
                  <Link to="/coordinator" style={navLinkStyle}>Coordinator</Link>
                )}
                {user.role === 'user' && (
                  <Link to="/members" style={navLinkStyle}>Members</Link>
                )}
                <IconButton onClick={handleMenuOpen}>
                  <Avatar sx={{ bgcolor: 'orange', ml: 2 }}>
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </Avatar>
                </IconButton>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                  <MenuItem disabled>{user.name}</MenuItem>
                  <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>
              </>
            )}
          </nav>
        </Toolbar>
      </AppBar>

      <Container maxWidth={false} sx={{ mt: 2 }}>
        <Routes>
          <Route path="/" element={user ? <Navigate to="/home" /> : <Navigate to="/login" />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/signup" element={<Signup setUser={setUser}/>} />
          <Route path="/home" element={user ? <Home user={user} tasks={tasks} refresh={fetchTasks} /> : <Navigate to="/login" />} />

          <Route
            path="/coordinator"
            element={
              user && user.role === 'admin'
                ? <Coordinator tasks={tasks} refresh={fetchTasks} user={user} />
                : <Navigate to="/" />
            }
          />

          <Route
            path="/members"
            element={
              user && user.role === 'user'
                ? <Members tasks={tasks} refresh={fetchTasks} user={user} />
                : <Navigate to="/" />
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Container>
    </Router>
  );
}

const navLinkStyle = {
  color: 'white',
  marginRight: '15px',
  textDecoration: 'none'
};

export default App;
