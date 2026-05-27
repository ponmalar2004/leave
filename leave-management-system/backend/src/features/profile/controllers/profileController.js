const profileService = require('../services/profileService');

const getProfile = async (req, res) => {
  try {
    const profile = await profileService.getProfile(req.params.user_id);
    if (!profile) return res.status(404).json({ message: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const updated = await profileService.updateProfile(req.params.user_id, req.body);
    res.json(updated);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

const updatePassword = async (req, res) => {
  try {
    await profileService.updatePassword(req.params.user_id, req.body);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ message: err.message });
  }
};

module.exports = { getProfile, updateProfile, updatePassword };
