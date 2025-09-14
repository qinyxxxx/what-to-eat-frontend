import React, { useState } from "react";
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Pagination,
  Container,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  IconButton,
  Snackbar,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment
} from "@mui/material";
import {
  Favorite,
  Restaurant,
  LocationOn,
  Edit,
  CheckCircle,
  Delete,
  Add,
  CloudUpload
} from "@mui/icons-material";

// API base URL
const API_BASE_URL = 'http://localhost:8080';

// Modern color palette
const getCardColor = (index) => {
  const colors = [
    '#667eea', // Modern blue
    '#764ba2', // Modern purple
    '#f093fb', // Modern pink
    '#f5576c', // Modern coral
    '#4facfe', // Modern cyan
    '#00f2fe', // Modern teal
    '#43e97b', // Modern green
    '#38f9d7'  // Modern mint
  ];
  return colors[index % colors.length];
};

function WishlistPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [visitedDialogOpen, setVisitedDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [editForm, setEditForm] = useState({ restaurantName: '', comment: '' });
  const [visitedForm, setVisitedForm] = useState({ comment: '' });
  const [addForm, setAddForm] = useState({
    restaurantName: '',
    address: '',
    comment: '',
    status: 'WISH',
    image: null
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [recordsData, setRecordsData] = useState({
    page: 1,
    size: 10,
    total: 0,
    items: []
  });

  // Fetch records from API
  const fetchRecords = async (page = 1) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('authToken');
      
      const response = await fetch(`${API_BASE_URL}/records?status=WISH&page=${page}&size=10`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log(response);
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setRecordsData(data.data);
          setCurrentPage(data.data.page);
        } else {
          throw new Error(data.message || 'Failed to fetch records');
        }
      } else {
        throw new Error('Failed to fetch records');
      }
    } catch (error) {
      console.error('Error fetching records:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load records',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount
  React.useEffect(() => {
    fetchRecords();
  }, []);

  // Handle page change
  const handlePageChange = (event, value) => {
    fetchRecords(value);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'WISH':
        return 'primary';
      case 'VISITED':
        return 'success';
      case 'FAVORITE':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'WISH':
        return 'Wish List';
      case 'VISITED':
        return 'Visited';
      case 'FAVORITE':
        return 'Favorite';
      default:
        return status;
    }
  };

  // Edit dialog handlers
  const handleEditClick = (record) => {
    setSelectedRecord(record);
    setEditForm({
      restaurantName: record.restaurant.name,
      comment: record.comment || ''
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      // Call API to update the record
      const response = await fetch(`${API_BASE_URL}/records/${selectedRecord.recordId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          restaurantName: editForm.restaurantName,
          comment: editForm.comment
        })
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: 'Record updated successfully!',
          severity: 'success'
        });
        setEditDialogOpen(false);
        // Refresh the data
        fetchRecords(currentPage);
      } else {
        throw new Error('Failed to update record');
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'Failed to update record',
        severity: 'error'
      });
    }
  };

  // Visited dialog handlers
  const handleVisitedClick = (record) => {
    setSelectedRecord(record);
    setVisitedForm({ comment: record.comment || '' });
    setVisitedDialogOpen(true);
  };

  const handleVisitedSave = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      // Call API to update record status to VISITED
      const response = await fetch(`${API_BASE_URL}/records/${selectedRecord.recordId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'VISITED',
          comment: visitedForm.comment
        })
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: 'Record marked as visited successfully!',
          severity: 'success'
        });
        setVisitedDialogOpen(false);
        // Refresh the data
        fetchRecords(currentPage);
      } else {
        throw new Error('Failed to update record');
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'Failed to mark as visited',
        severity: 'error'
      });
    }
  };

  // Delete dialog handlers
  const handleDeleteClick = (record) => {
    setSelectedRecord(record);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      // Call API to delete the record
      const response = await fetch(`${API_BASE_URL}/records/${selectedRecord.recordId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: 'Record deleted successfully!',
          severity: 'success'
        });
        setDeleteDialogOpen(false);
        // Refresh the data
        fetchRecords(currentPage);
      } else {
        throw new Error('Failed to delete record');
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'Failed to delete record',
        severity: 'error'
      });
    }
  };

  // Add new record handlers
  const handleAddClick = () => {
    setAddForm({
      restaurantName: '',
      address: '',
      comment: '',
      status: 'WISH',
      image: null
    });
    setAddDialogOpen(true);
  };

  const handleAddSave = async () => {
    try {
      const token = localStorage.getItem('authToken');
      
      // Create FormData for image upload
      const formData = new FormData();
      formData.append('restaurantName', addForm.restaurantName);
      formData.append('address', addForm.address);
      formData.append('comment', addForm.comment);
      formData.append('status', addForm.status);
      if (addForm.image) {
        formData.append('image', addForm.image);
      }

      // Call API to create new record
      const response = await fetch(`${API_BASE_URL}/records`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: 'Record added successfully!',
          severity: 'success'
        });
        setAddDialogOpen(false);
        
        // Refresh the data
        fetchRecords(currentPage);
      } else {
        throw new Error('Failed to create record');
      }
    } catch {
      setSnackbar({
        open: true,
        message: 'Failed to add record',
        severity: 'error'
      });
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setAddForm({ ...addForm, image: file });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Statistics */}
      <Box sx={{ mb: 4, textAlign: 'center' }}>
        <Grid container spacing={2} justifyContent="center">
          <Grid item>
            <Box 
              onClick={handleAddClick}
              sx={{ 
                p: 2, 
                borderRadius: 3, 
                bgcolor: '#43e97b',
                color: 'white',
                minWidth: 120,
                boxShadow: '0 8px 32px rgba(67, 233, 123, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 12px 40px rgba(67, 233, 123, 0.4)',
                }
              }}
            >
              <Add sx={{ fontSize: 32, mb: 1 }} />
              <Typography variant="body2">Add New</Typography>
            </Box>
          </Grid>
          <Grid item>
            <Box sx={{ 
              p: 2, 
              borderRadius: 3, 
              bgcolor: '#667eea',
              color: 'white',
              minWidth: 120,
              boxShadow: '0 8px 32px rgba(102, 126, 234, 0.3)'
            }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {recordsData.total}
              </Typography>
              <Typography variant="body2">Total Saved</Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Restaurant Cards Grid */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        mb: 4 
      }}>
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 3,
          width: '100%',
          maxWidth: '1400px'
        }}>
          {loading ? (
            // Loading skeleton
            Array.from(new Array(8)).map((_, index) => (
              <Card key={index} sx={{ 
                height: 360, 
                width: 280,
                minHeight: 360,
                maxHeight: 360,
                minWidth: 280,
                maxWidth: 280,
                justifySelf: 'center'
              }}>
                <Skeleton variant="rectangular" height={160} />
                <CardContent sx={{ height: 200, p: 2 }}>
                  <Skeleton variant="text" height={32} />
                  <Skeleton variant="text" height={24} />
                  <Skeleton variant="text" height={20} />
                </CardContent>
              </Card>
            ))
          ) : (
            recordsData.items.map((item, index) => (
              <Card key={item.recordId} sx={{ 
                height: 360,
                width: 280,
                minHeight: 360,
                maxHeight: 360,
                minWidth: 280,
                maxWidth: 280,
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 16px 32px rgba(0,0,0,0.15)',
                },
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 3,
                overflow: 'hidden',
                justifySelf: 'center'
              }}>
                <CardMedia
                  component="div"
                  sx={{
                    height: 160,
                    minHeight: 160,
                    maxHeight: 160,
                    bgcolor: getCardColor(index),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    flexShrink: 0
                  }}
                >
                  <Restaurant sx={{ fontSize: 48, color: 'white' }} />
                  
                  {/* Favorite Icon - moved to top left */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 8,
                      left: 8,
                      borderRadius: '50%',
                      p: 0.5,
                      backdropFilter: 'blur(10px)'
                    }}
                  >
                    <Favorite sx={{ fontSize: 20, color: 'white' }} />
                  </Box>
                  
                  {/* Edit Icon */}
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(item);
                    }}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      bgcolor: 'rgba(255,255,255,0.9)',
                      borderRadius: '50%',
                      p: 0.5,
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,1)',
                      }
                    }}
                  >
                    <Edit sx={{ fontSize: 18, color: '#667eea' }} />
                  </IconButton>
                  
                  {/* Delete Icon */}
                  <IconButton
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(item);
                    }}
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 48,
                      bgcolor: 'rgba(255,255,255,0.9)',
                      borderRadius: '50%',
                      p: 0.5,
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,1)',
                      }
                    }}
                  >
                    <Delete sx={{ fontSize: 20, color: '#ff4757' }} />
                  </IconButton>
                </CardMedia>
                
                <CardContent sx={{ 
                  p: 2, 
                  height: 200, 
                  minHeight: 200,
                  maxHeight: 200,
                  display: 'flex', 
                  flexDirection: 'column',
                  flex: 1,
                  flexShrink: 0,
                  width: '100%'
                }}>
                  <Typography 
                    variant="h6" 
                    component="h3" 
                    sx={{ 
                      fontWeight: 'bold',
                      mb: 1,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      width: '100%'
                    }}
                  >
                    {item.restaurant.name}
                  </Typography>
                  
                  <Chip
                    label={getStatusText(item.status)}
                    color={getStatusColor(item.status)}
                    size="small"
                    sx={{ mb: 1, alignSelf: 'flex-start', flexShrink: 0 }}
                  />
                  
                  {item.comment && (
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: 1.4,
                        flex: 1,
                        minHeight: 50,
                        maxHeight: 50,
                        width: '100%',
                        wordWrap: 'break-word',
                        whiteSpace: 'normal',
                        mb: 1
                      }}
                    >
                      {item.comment}
                    </Typography>
                  )}
                  
                  {/* Visited Button */}
                  <Button
                    variant="contained"
                    color="success"
                    size="small"
                    startIcon={<CheckCircle />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVisitedClick(item);
                    }}
                    sx={{ 
                      alignSelf: 'flex-start',
                      flexShrink: 0,
                      textTransform: 'none',
                      fontSize: '0.75rem',
                      py: 0.5,
                      px: 1.5,
                      bgcolor: '#4caf50',
                      '&:hover': {
                        bgcolor: '#45a049'
                      }
                    }}
                  >
                    Visited
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </Box>
      </Box>

      {/* Pagination */}
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <Pagination
          count={Math.ceil(recordsData.total / recordsData.size)}
          page={currentPage}
          onChange={handlePageChange}
          color="primary"
          size="large"
          showFirstButton
          showLastButton
          sx={{
            '& .MuiPaginationItem-root': {
              fontSize: '1.1rem',
              fontWeight: 'bold'
            }
          }}
        />
      </Box>

      {/* Empty State */}
      {!loading && recordsData.items.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Restaurant sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            No saved restaurants yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Start exploring food and add your favorite restaurants to your wish list!
          </Typography>
    </Box>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Restaurant Record</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Restaurant Name"
            fullWidth
            variant="outlined"
            value={editForm.restaurantName}
            onChange={(e) => setEditForm({ ...editForm, restaurantName: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            margin="dense"
            label="Comment"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            value={editForm.comment}
            onChange={(e) => setEditForm({ ...editForm, comment: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Visited Dialog */}
      <Dialog open={visitedDialogOpen} onClose={() => setVisitedDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Mark as Visited</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            You're about to mark "{selectedRecord?.restaurant?.name}" as visited. Add a comment about your experience:
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Comment"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            value={visitedForm.comment}
            onChange={(e) => setVisitedForm({ ...visitedForm, comment: e.target.value })}
            placeholder="How was your experience? Any recommendations?"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setVisitedDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleVisitedSave} variant="contained" color="success">
            Mark as Visited
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Delete Restaurant Record</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to delete "{selectedRecord?.restaurant?.name}" from your wish list? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add New Record Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Restaurant</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                autoFocus
                margin="dense"
                label="Restaurant Name"
                fullWidth
                variant="outlined"
                value={addForm.restaurantName}
                onChange={(e) => setAddForm({ ...addForm, restaurantName: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                margin="dense"
                label="Address"
                fullWidth
                variant="outlined"
                value={addForm.address}
                onChange={(e) => setAddForm({ ...addForm, address: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth margin="dense">
                <InputLabel>Status</InputLabel>
                <Select
                  value={addForm.status}
                  label="Status"
                  onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                >
                  <MenuItem value="WISH">Wish List</MenuItem>
                  <MenuItem value="VISITED">Visited</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<CloudUpload />}
                sx={{ 
                  mt: 1, 
                  py: 1.5,
                  borderStyle: addForm.image ? 'solid' : 'dashed'
                }}
              >
                {addForm.image ? addForm.image.name : 'Upload Image'}
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </Button>
            </Grid>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Comment"
                fullWidth
                variant="outlined"
                multiline
                rows={3}
                value={addForm.comment}
                onChange={(e) => setAddForm({ ...addForm, comment: e.target.value })}
                placeholder="Add your thoughts about this restaurant..."
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button 
            onClick={handleAddSave} 
            variant="contained" 
            color="primary"
            disabled={!addForm.restaurantName || !addForm.address}
          >
            Add Restaurant
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default WishlistPage;