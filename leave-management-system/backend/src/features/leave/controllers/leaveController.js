const leaveService = require('../services/leaveService');

const getAllRequests = async (req, res) => {
  try {
    const leaves = await leaveService.getAllRequests(req.query.manager);
    res.json(leaves);
  } catch (err) {
    console.error('getAllRequests:', err.message);
    res.status(500).json({ message: 'Failed to fetch leave requests' });
  }
};

const getUserLeaves = async (req, res) => {
  try {
    const data = await leaveService.getUserLeaves(req.params.employee_id);
    res.json(data);
  } catch (err) {
    console.error('getUserLeaves:', err.message);
    res.status(500).json({ message: 'Failed to fetch employee leave data' });
  }
};

const getLeaveById = async (req, res) => {
  try {
    const leave = await leaveService.getLeaveById(req.params.request_id);
    if (!leave) return res.status(404).json({ message: 'Leave request not found' });
    res.json(leave);
  } catch (err) {
    console.error('getLeaveById:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const applyLeave = async (req, res) => {
  try {
    const newLeave = await leaveService.applyLeave(req.body);
    res.status(200).json(newLeave);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

const updateLeave = async (req, res) => {
  try {
    const updated = await leaveService.updateLeave(req.params.request_id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

const updateLeaveStatus = async (req, res) => {
  try {
    const updated = await leaveService.updateLeaveStatus(req.params.request_id, req.body);
    res.json(updated);
  } catch (err) {
    console.error('updateLeaveStatus:', err.message);
    res.status(500).json({ message: 'Leave status update failed' });
  }
};

module.exports = {
  getAllRequests, getUserLeaves, getLeaveById,
  applyLeave, updateLeave, updateLeaveStatus,
};
