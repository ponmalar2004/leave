const userDB        = require('../db/userQueries');
const { sendMail }  = require('../../../config/mail');

const getAllUsers = () => userDB.findAll();

const createUser = async ({ username, email, password_hash, role, department, reporting_to }) => {
  if (!username || !email || !password_hash || !role) {
    const err = new Error('Missing required fields');
    err.status = 400;
    throw err;
  }

  const existing = await userDB.findByEmailOrUsername(
    email.trim().toLowerCase(),
    username.trim().toLowerCase()
  );
  if (existing) {
    const err = new Error('User already exists');
    err.status = 400;
    throw err;
  }

  const newUser = await userDB.insert({
    username:      username.trim(),
    email:         email.trim().toLowerCase(),
    password_hash: password_hash.trim(),
    role:          role.trim().toLowerCase(),
    department:    department || null,
    reporting_to:  reporting_to || null,
  });

  // Fire-and-forget welcome email
  sendMail(
    newUser.email,
    'Account Created – Avanteec System',
    `Hello ${newUser.username},\n\nYour account has been created.\n\nRole: ${newUser.role}\nDepartment: ${newUser.department || 'General'}\n\nRegards,\nAvanteec System`
  );

  return newUser;
};

const updateUser = async (id, payload) => {
  const current = await userDB.findById(id);
  if (!current) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  // Merge with existing values so partial updates work
  const data = {
    username:     payload.username     ?? current.username,
    email:        payload.email        ?? current.email,
    role:         payload.role         ?? current.role,
    department:   payload.department   ?? current.department,
    reporting_to: payload.reporting_to ?? current.reporting_to,
  };

  return userDB.update(id, data);
};

const deleteUser = (id) => userDB.remove(id);

module.exports = { getAllUsers, createUser, updateUser, deleteUser };
