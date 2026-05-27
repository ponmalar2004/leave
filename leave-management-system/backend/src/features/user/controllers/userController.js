const userService = require('../services/userService');

const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error('getAllUsers:', err.message);
    res.status(500).json({ message: 'Database Error' });
  }
};

const createUser = async (req, res) => {
  try {
    // Accept either 'password' (from frontend) or 'password_hash' (direct API)
    const payload = {
      ...req.body,
      password_hash: req.body.password_hash || req.body.password,
    };
    const user = await userService.createUser(payload);
    res.status(201).json(user);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const updated = await userService.updateUser(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('deleteUser:', err.message);
    res.status(500).json({ message: 'Delete failed' });
  }
};

module.exports = { getAllUsers, createUser, updateUser, deleteUser };
