import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Autocomplete,
  Chip,
  Avatar,
  Tooltip,
  Box,
} from '@mui/material';
import axios from 'axios';

function stringToColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = `hsl(${hash % 360}, 60%, 60%)`;
  return color;
}

const TAG_COLORS = {
  Urgent: '#e53935',     // red
  Medium: '#fb8c00',     // orange
  Low: '#43a047',        // green
  Bug: '#1e88e5',        // blue
};

const getColor = (tag) => {
  const label = typeof tag === 'string' ? tag : tag.label;
  return TAG_COLORS[label] || '#9e9e9e'; // default gray if label not in map
};

const AddTaskModal = ({ open, onClose, onAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    members: [],
    attachments: []
  });

  const [memberOptions, setMemberOptions] = useState([]);
  const [tags, setTags] = useState([]);

  // Fetch members from db.json
  useEffect(() => {
    if (open) {
      axios.get('http://localhost:3000/members')
        .then(res => setMemberOptions(res.data))
        .catch(err => console.error('Failed to load members', err));
    }
  }, [open]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async () => {
    const base64Files = await Promise.all(
      (formData.attachments || []).map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve({ name: file.name, url: reader.result });
        reader.onerror = (err) => reject(err);
      }))
    );

    const formattedDueDate = formData.dueDate ? new Date(formData.dueDate).toISOString() : null;

    const newTask = {
      ...formData,
      attachments: base64Files,
      dueDate: formattedDueDate,
      tags: '',
      status: 'to-do',
    };

    axios.post('http://localhost:3000/tasks', newTask)
      .then(() => {
        onAdded();
        onClose();
        setFormData({ title: '', description: '', dueDate: '', members: [], attachments: [] });
      })
      .catch(console.error);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create Task</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          <TextField
            label="Title"
            name="title"
            fullWidth
            value={formData.title}
            onChange={handleChange}
          />
          <TextField
            label="Description"
            name="description"
            fullWidth
            multiline
            rows={3}
            value={formData.description}
            onChange={handleChange}
          />
          <TextField
            type="datetime-local"
            name="dueDate"
            label="Due Date"
            InputLabelProps={{ shrink: true }}
            value={formData.dueDate}
            onChange={handleChange}
          />
          <Autocomplete
            multiple
            freeSolo
            options={Object.keys(TAG_COLORS)}
            value={tags}
            onChange={(event, newValue) =>
              setTags(
                newValue.map((label) => ({
                  label: typeof label === 'string' ? label : label.label,
                  color: getColor(label),
                }))
              )
            }
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  key={index}
                  label={option.label}
                  style={{ backgroundColor: option.color, color: 'white' }}
                  {...getTagProps({ index })}
                />
              ))
            }
            getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
            renderInput={(params) => <TextField {...params} label="Tags" placeholder="Add tags like Urgent, Bug..." />}
          />

          <Autocomplete
            multiple
            options={memberOptions}
            getOptionLabel={(option) => option.name}
            value={formData.members}
            onChange={(e, newValue) => {
              setFormData((prev) => ({ ...prev, members: newValue }));
            }}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => (
                <Chip
                  {...getTagProps({ index })}
                  key={option.id}
                  avatar={
                    <Avatar sx={{ bgcolor: stringToColor(option.name) }}>
                      {option.name[0].toUpperCase()}
                    </Avatar>
                  }
                  label={option.name}
                />
              ))
            }
            renderInput={(params) => (
              <TextField {...params} label="Assign to Members" />
            )}
          />

          {formData.members.length > 0 && (
            <Box mt={1} display="flex" gap={1}>
              {formData.members.map((member) => (
                <Tooltip key={member.id} title={member.name}>
                  <Avatar sx={{ bgcolor: stringToColor(member.name) }}>
                    {member.name[0].toUpperCase()}
                  </Avatar>
                </Tooltip>
              ))}
            </Box>
          )}

          <input
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
            onChange={(e) => {
              const files = Array.from(e.target.files);
              setFormData((prev) => ({ ...prev, attachments: files }));
            }}
          />

        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" style={{borderRadius: 20, backgroundColor: "gray"}}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" style={{borderRadius: 20}}>Create</Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddTaskModal;