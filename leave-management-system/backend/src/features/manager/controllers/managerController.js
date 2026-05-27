const managerService = require('../services/managerService');

const getAllManagers = async (req, res) => {
  try {
    const managers = await managerService.getAllManagers();
    res.json(managers);
  } catch (err) {
    console.error('getAllManagers:', err.message);
    res.status(500).json({ message: 'Failed to fetch managers' });
  }
};

module.exports = { getAllManagers };
