import React, { useState } from 'react';
import {
  Typography,
  Paper,
  Box,
  IconButton,
  Modal,
  Divider,
  Avatar,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Chip,
  InputAdornment,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AttachmentIcon from '@mui/icons-material/Attachment';
import DownloadIcon from '@mui/icons-material/Download';
import SendIcon from '@mui/icons-material/Send';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import PieArcLabelChart from './PieArcLabelChart'; 
import BarStatusChart from './BarStatusChart';
import AddTaskModal from './AddTaskModal';
import EditTaskModal from './EditTaskModal';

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

const Coordinator = ({ tasks = [], refresh, user }) => {
  const [selectedTask, setSelectedTask] = useState(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [openList, setOpenList] = useState(false);
  const [editData, setEditData] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCharts, setShowCharts] = useState(false);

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

  const handleDelete = async (taskId) => {
    await axios.delete(`http://localhost:3000/tasks/${taskId}`);
    refresh();
  };

  const handleEdit = (task) => {
    setEditData(task);
  };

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

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <TextField
          placeholder='Search....'
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="contained"
            onClick={() => setOpenAdd(true)}
            style={{ borderRadius: 20, backgroundColor: "#00b7ffff" }}
          >
            + Add
          </Button>
          <Button
            variant="contained"
            onClick={() => setOpenList(true)}
            style={{ borderRadius: 20, backgroundColor: "#00b7ffff" }}
          >
            List
          </Button>
          <IconButton
            onClick={() => setShowCharts(!showCharts)}
            sx={{
              color: 'black',
              borderRadius: '50%',
              '&:hover': {}
            }}
          >
            {showCharts ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </Box>
      
      {showCharts && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 4,
            mb: 4,
          }}
        >
          <PieArcLabelChart tasks={tasks} />
          <BarStatusChart tasks={tasks} />
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          width: '100%',
          gap: 2,
        }}
      >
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
                  <Box sx={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 0.5 }}>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(task);
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(task.id);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Typography variant="subtitle1" fontWeight="bold">
                    {task.title}
                  </Typography>

                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    {task.description}
                  </Typography>

                  {task.dueDate && (
                    <Typography
                      variant="body2"
                      sx={{ mt: 1, color: isOverdue(task) ? 'red' : 'inherit', fontWeight: 'bold' }}
                    >
                      Due: {new Date(task.dueDate).toLocaleString()}
                    </Typography>
                  )}

                  {/* Tags */}
                  {task.tags && (
                    <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      {task.tags.map((tag, i) => (
                        <Chip key={i} label={tag.label} size="small" style={{ backgroundColor: tag.color, color: 'white' }} />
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

      {/* Task Details Modal */}
      <Modal
        open={!!selectedTask}
        onClose={() => {
          setSelectedTask(null);
          setCommentText('');
        }}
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
                <Typography variant="caption" color="textSecondary" sx={{ mt: 2, display: 'block' }}>
                  Due Date & Days: {new Date(selectedTask.dueDate).toLocaleString()}
                </Typography>
              )}

              {selectedTask.attachments?.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Attachments:
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {selectedTask.attachments.map((file, i) => {
                      const fileURL = file.data; 
                      const fileName = file.name || `attachment-${i + 1}`;
                      return (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            p: 1,
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            backgroundColor: '#f9f9f9',
                            gap: 1,
                          }}
                        >
                          <Button
                            variant="text"
                            sx={{ textTransform: 'none', color: '#1976d2', fontSize: '14px', padding: 0 }}
                            onClick={() => {
                              const byteString = atob(file.data.split(',')[1]);
                              const mimeString = file.data.split(',')[0].split(':')[1].split(';')[0];

                              const ab = new ArrayBuffer(byteString.length);
                              const ia = new Uint8Array(ab);
                              for (let i = 0; i < byteString.length; i++) {
                                ia[i] = byteString.charCodeAt(i);
                              }

                              const blob = new Blob([ab], { type: mimeString });
                              const blobUrl = URL.createObjectURL(blob);

                              window.open(blobUrl, '_blank');
                            }}
                          >
                            <AttachmentIcon fontSize="small" sx={{ mr: 0.5 }} />
                            {file.name}
                          </Button>

                          <Button
                            variant="contained"
                            size="small"
                            sx={{ minWidth: 80, borderRadius: 8 }}
                            onClick={() => {
                              const a = document.createElement('a');
                              a.href = fileURL;
                              a.download = fileName;
                              a.click();
                            }}
                          >
                            <DownloadIcon fontSize='small' />
                            Download
                          </Button>
                        </Box>
                      );
                    })}
                  </Box>
                </>
              )}

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>
                Comments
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
                />
                <IconButton
                  onClick={() => {
                    if (!commentText.trim()) return;
                    const newComment = {
                      name: user?.name || 'User',
                      text: commentText,
                      time: new Date().toISOString(),
                    };
                    const updatedTask = {
                      ...selectedTask,
                      comments: [...(selectedTask.comments || []), newComment],
                    };
                    setSelectedTask(updatedTask);
                    setCommentText('');

                    axios.put(`http://localhost:3000/tasks/${selectedTask.id}`, updatedTask).then(() => {
                      refresh();
                    });
                  }}
                  color="primary"
                >
                  <SendIcon />
                </IconButton>
              </Box>
            </>
          )}
        </Box>
      </Modal>

      <Modal
        open={openList}
        onClose={() => setOpenList(false)}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box
          sx={{
            width: '90%',
            maxWidth: 900,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 3,
            maxHeight: '80vh',
            overflowY: 'auto',
          }}
        >
          <Typography variant="h6" mb={2}>
            All Tasks List
          </Typography>

          <TableContainer component={Paper}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Title</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Members</TableCell>
                  <TableCell>Created At</TableCell>
                  <TableCell>Attachments</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow
                    key={task.id}
                    hover
                    onClick={() => setSelectedTask(task)}
                    sx={{ cursor: 'pointer' }}
                  >
                    <TableCell>{task.title}</TableCell>
                    <TableCell sx={{ maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.description}
                    </TableCell>
                    <TableCell>{COLUMN_TITLES[task.status]}</TableCell>
                    <TableCell>{task.members?.map(m => m.name).join(', ') || '-'}</TableCell>
                    <TableCell>{new Date(task.createdAt).toLocaleString()}</TableCell>
                    <TableCell>{task.attachments?.length || 0}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ mt: 2, textAlign: 'right' }}>
            <Button variant="contained" onClick={() => setOpenList(false)}>
              Close
            </Button>
          </Box>
        </Box>
      </Modal>

      <AddTaskModal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onAdded={() => {
          setOpenAdd(false);
          refresh();
        }}
      />

      <EditTaskModal
        open={!!editData}
        onClose={() => setEditData(null)}
        onAdded={() => {
          setEditData(null);
          refresh();
        }}
        initialData={editData}
      />
    </>
  );
};

export default Coordinator;