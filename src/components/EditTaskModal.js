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
  return `hsl(${hash % 360}, 60%, 60%)`;
}

const TAG_COLORS = {
  Urgent: '#e53935',
  Bug: '#1e88e5',
  Medium: '#fb8c00',
  Low: '#43a047',
};

const getColor = (tag) => {
  const label = typeof tag === 'string' ? tag : tag.label;
  return TAG_COLORS[label] || '#9e9e9e'; // default gray
};

const EditTaskModal = ({ open, onClose, onAdded, initialData = null }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    members: [],
    attachments: [],
    tags: [],
  });

  const [memberOptions, setMemberOptions] = useState([]);

  useEffect(() => {
    if (initialData && open) {
      let dueDate = '';
      if (initialData.dueDate) {
        const dt = new Date(initialData.dueDate);
        const pad = (n) => n.toString().padStart(2, '0');
        dueDate = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
      }

      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        dueDate,
        members: initialData.members || [],
        attachments: initialData.attachments || [],
        tags: initialData.tags || [],

      });
    } else if (!open) {
      setFormData({
        title: '',
        description: '',
        dueDate: '',
        members: [],
        attachments: [],
        tags: [],
      });
    }
  }, [initialData, open]);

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
      (formData.attachments || []).map((file) => {
        if (file?.data && file?.name) {
          return file;
        }

        if (file instanceof File) {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve({ name: file.name, data: reader.result });
            reader.onerror = (err) => reject(err);
          });
        }

        return Promise.resolve(null);
      })
    );

    const validFiles = base64Files.filter(f => f); 

    const payload = {
      ...formData,
      attachments: validFiles,
      status: initialData?.status || 'to-do',
      createdAt: initialData?.createdAt || new Date().toISOString(),
    };

    try {
      if (initialData?.id) {
        await axios.put(`http://localhost:3000/tasks/${initialData.id}`, {
          ...initialData,
          ...payload,
        });
      } else {
        await axios.post('http://localhost:3000/tasks', payload);
      }
      onAdded();
      onClose();
    } catch (error) {
      console.error('Failed to save task:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? 'Edit Task' : 'Create Task'}</DialogTitle>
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
            value={formData.tags}
            onChange={(event, newValue) =>
              setFormData((prev) => ({
                ...prev,
                tags: newValue.map((label) => ({
                  label: typeof label === 'string' ? label : label.label,
                  color: getColor(label),
                })),
              }))
            }
            getOptionLabel={(option) => (typeof option === 'string' ? option : option.label)}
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
            renderInput={(params) => <TextField {...params} label="Tags" placeholder="Add tags like Urgent, Bug..." />}
          />

          <Autocomplete
            multiple
            options={memberOptions}
            getOptionLabel={(option) => option.name}
            value={formData.members}
            onChange={(e, newValue) => setFormData((prev) => ({ ...prev, members: newValue }))}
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
            renderInput={(params) => <TextField {...params} label="Assign to Members" />}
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
              setFormData((prev) => ({
                ...prev,
                attachments: [...prev.attachments.filter(att => att?.data && att?.name), ...files],
              }));
            }}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained" style={{ borderRadius: 20, backgroundColor: 'gray' }}>
          Close
        </Button>
        <Button onClick={handleSubmit} variant="contained" style={{ borderRadius: 20 }}>
          {initialData ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditTaskModal;
