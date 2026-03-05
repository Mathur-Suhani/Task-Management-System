import React, { useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  IconButton,
  Modal,
  Divider,
  Avatar,
  TextField,
  Chip,
  InputAdornment,
} from '@mui/material';
import AttachmentIcon from '@mui/icons-material/Attachment';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';

const COLUMN_TITLES = {
  'to-do': 'To Do',
  'in-progress': 'In Progress',
  review: 'Review',
  completed: 'Completed',
};

function stringToColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return `hsl(${hash % 360}, 60%, 60%)`;
}

const Members = ({ tasks = [], refresh, user }) => {
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = async (e, newStatus) => {
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id.toString() === taskId);
    if (!task) return;

    const updatedTask = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : null,
    };

    await axios.put(`http://localhost:3000/tasks/${task.id}`, updatedTask);
    refresh();
  };

  const handleDragOver = (e) => e.preventDefault();

  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'completed') return false;
    return new Date(task.dueDate) < new Date();
  };

  const filteredTasks = tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const tasksByStatus = {
    'to-do': [],
    'in-progress': [],
    review: [],
    completed: [],
  };

  if (Array.isArray(filteredTasks)) {
    filteredTasks.forEach((task) => {
      tasksByStatus[task.status]?.push(task);
    });
  }

  const addComment = async () => {
    if (!commentText.trim()) return;

    const newComment = {
      name: user?.name || 'User',
      text: commentText.trim(),
      time: new Date().toISOString(),
    };

    const updatedTask = {
      ...selectedTask,
      comments: [...(selectedTask.comments || []), newComment],
    };

    setSelectedTask(updatedTask);
    setCommentText('');

    try {
      await axios.put(`http://localhost:3000/tasks/${selectedTask.id}`, updatedTask);
      await refresh();
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          width: '100%',
          gap: 2,
        }}
      >
        <TextField
          placeholder='Search...'
          variant="outlined"
          size="small"
          fullWidth
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        {Object.keys(COLUMN_TITLES).map((status) => (
          <Box
            key={status}
            sx={{
              flex: '1 1 22%',
              minWidth: '260px',
              backgroundColor: '#fafafa',
              borderRadius: 2,
              p: 1,
              boxShadow: 1,
              position: 'relative',
            }}
          >
            <Box
              sx={{
                backgroundColor:
                  status === 'to-do'
                    ? '#2196f3'
                    : status === 'in-progress'
                    ? '#ff9800'
                    : status === 'review'
                    ? '#9c27b0'
                    : '#4caf50',
                color: 'white',
                textAlign: 'center',
                py: 1,
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                fontWeight: 'bold',
                fontSize: '16px',
              }}
            >
              {COLUMN_TITLES[status]}
            </Box>

            <Paper
              onDrop={(e) => handleDrop(e, status)}
              onDragOver={handleDragOver}
              sx={{
                backgroundColor: '#f9f9f9',
                borderBottomLeftRadius: 8,
                borderBottomRightRadius: 8,
                border: '1px solid #e0e0e0',
                p: 2,
                minHeight: 100,
                position: 'relative',
              }}
            >
              {tasksByStatus[status].map((task) => (
                <Box
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  onClick={() => setSelectedTask(task)}
                  sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    boxShadow: 3,
                    bgcolor: '#fff',
                    cursor: 'pointer',
                    borderLeft: `5px solid ${
                      task.status === 'to-do'
                        ? '#2196f3'
                        : task.status === 'in-progress'
                        ? '#ff9800'
                        : task.status === 'review'
                        ? '#9c27b0'
                        : '#4caf50'
                    }`,
                    position: 'relative',
                    transition: '0.3s',
                    border: isOverdue(task) ? '2px solid red' : undefined,
                    '&:hover': {
                      boxShadow: 6,
                    },
                  }}
                >
                  <Typography variant="subtitle1" fontWeight="bold">
                    {task.title}
                  </Typography>

                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    {task.description}
                  </Typography>

                  {task.dueDate && (
                    <Typography
                      variant="body2"
                      sx={{
                        mt: 1,
                        fontWeight: 'bold',
                        color: isOverdue(task) ? 'red' : 'inherit',
                      }}
                    >
                      Due: {new Date(task.dueDate).toLocaleString()}
                    </Typography>
                  )}

                  {task.tags && (
                    <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {task.tags.map((tag, i) => (
                        <Chip
                          key={i}
                          label={tag.label}
                          size="small"
                          style={{ backgroundColor: tag.color, color: 'white' }}
                        />
                      ))}
                    </Box>
                  )}

                  {task.attachments?.length > 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.3,
                        mt: 1,
                        color: 'gray',
                      }}
                    >
                      <AttachmentIcon fontSize="small" />
                      <Typography variant="caption" component="span">
                        {task.attachments.length} Attachment{task.attachments.length > 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  )}

                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      display: 'flex',
                      gap: 0.5,
                    }}
                  >
                    {task.members?.map((member, i) => (
                      <Avatar
                        key={i}
                        title={member.name}
                        sx={{
                          width: 24,
                          height: 24,
                          fontSize: 12,
                          bgcolor: stringToColor(member.name),
                        }}
                      >
                        {member.name?.[0]?.toUpperCase()}
                      </Avatar>
                    ))}
                  </Box>
                </Box>
              ))}
            </Paper>
          </Box>
        ))}
      </Box>

      {/* Task Detail Modal */}
      <Modal
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box
          sx={{
            width: 400,
            bgcolor: 'white',
            p: 3,
            borderRadius: 2,
            boxShadow: 24,
            maxHeight: '80vh',
            overflowY: 'auto',
          }}
        >
          {selectedTask && (
            <>
              <Typography variant="h6" gutterBottom>
                {selectedTask.title}
              </Typography>
              <Typography variant="body2" gutterBottom>
                {selectedTask.description}
              </Typography>
              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2">Assigned Members:</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                {selectedTask.members?.map((m, idx) => (
                  <Avatar
                    key={idx}
                    sx={{
                      width: 30,
                      height: 30,
                      bgcolor: stringToColor(m.name),
                      fontSize: 14,
                    }}
                    title={m.name}
                  >
                    {m.name?.[0]?.toUpperCase()}
                  </Avatar>
                ))}
              </Box>

              {selectedTask.dueDate && (
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ mt: 2, display: 'block' }}
                >
                  Due Date: {new Date(selectedTask.dueDate).toLocaleString()}
                </Typography>
              )}

              {selectedTask.attachments?.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Attachments:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {selectedTask.attachments.map((file, i) => (
                      <Box
                        key={i}
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          border: '1px solid #ddd',
                          borderRadius: '6px',
                          padding: '6px 12px',
                          fontSize: '14px',
                          bgcolor: '#f9f9f9',
                        }}
                      >
                        <Box
                          component="a"
                          href={file.data}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ color: '#1976d2', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <AttachmentIcon fontSize="small" />
                          {file.name || 'Unnamed File'}
                        </Box>
                        <a
                          href={file.data}
                          download={file.name || 'attachment'}
                          style={{
                            padding: '4px 10px',
                            fontSize: '12px',
                            border: '1px solid #1976d2',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            color: '#1976d2',
                          }}
                        >
                          Download
                        </a>
                      </Box>
                    ))}
                  </Box>
                </>
              )}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Comments:
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2, maxHeight: 200, overflowY: 'auto' }}>
                {(selectedTask.comments || []).map((comment, idx) => {
                  const isOwnComment = comment.name === user?.name;

                  return (
                    <Box
                      key={idx}
                      sx={{
                        display: 'flex',
                        justifyContent: isOwnComment ? 'flex-end' : 'flex-start',
                        width: '100%',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: isOwnComment ? 'row-reverse' : 'row',
                          alignItems: 'flex-start',
                          gap: 1,
                          maxWidth: '80%',
                        }}
                      >

                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: 14,
                            bgcolor: stringToColor(comment.name),
                            mt: '4px',
                          }}
                          title={comment.name}
                        >
                          {comment.name?.[0]?.toUpperCase()}
                        </Avatar>

                        <Box
                          sx={{
                            backgroundColor: isOwnComment ? '#dcf8c6' : '#f0f0f0',
                            borderRadius: 3,
                            p: 1.5,
                            border: '1px solid #ddd',
                            minWidth: '100px',
                            maxWidth: '100%',
                          }}
                        >
                          <Typography variant="body2" fontWeight="bold" sx={{ mb: 0.5 }}>
                            {isOwnComment ? 'You' : comment.name}
                          </Typography>
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                            {comment.text}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="textSecondary"
                            sx={{ mt: 0.5, display: 'block', textAlign: 'right' }}
                          >
                            {new Date(comment.time).toLocaleString()}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>

              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment"
                  style={{
                    flexGrow: 1,
                    padding: '6px 10px',
                    borderRadius: '4px',
                    border: '1px solid #ccc',
                    fontSize: '14px',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addComment();
                  }}
                />
                <IconButton onClick={addComment} color="primary" sx={{ p: '10px' }}>
                  <SendIcon />
                </IconButton>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </>
  );
};

export default Members;