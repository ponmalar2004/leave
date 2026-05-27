const managerDB = require('../db/managerQueries');

const getAllManagers = () => managerDB.findAllManagers();

module.exports = { getAllManagers };
