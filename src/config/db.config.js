// db.config.js
const mongoose = require("mongoose");
const { mongoURI } = require("./index");
const logger = require("../utils/logger");
const Role = require("../models/role.model");

const connectDB = async () => {
  try {
    await mongoose.connect(mongoURI);
    logger.info("Connected to MongoDB");
    await initRoles();
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

async function initRoles() {
  try {
    const rolesCount = await Role.estimatedDocumentCount();
    if (rolesCount === 0) {
      const roles = [{ roleName: "user" }, { roleName: "admin" }];
      // P1 fix: was .map() with fire-and-forget saves; now properly awaited
      await Promise.all(roles.map((role) => new Role(role).save()));
      logger.info("Default roles seeded: user, admin");
    } else {
      logger.info("Roles already initialised");
    }
  } catch (error) {
    logger.error(`Role initialisation failed: ${error.message}`);
  }
}

module.exports = connectDB;
