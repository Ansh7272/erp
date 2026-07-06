const tbl = require("./TableName");  // Reference to the table name constants
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");  // Import sequelize instance

const StoreDepartment = sequelize.define(tbl.TBL_STORE_DEPARTMENT, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    departmentCode: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    departmentName: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    departmentAddress: {
        type: Sequelize.TEXT,
        trim: true,
        allowNull: true  // Assuming address can be optional
    },
    addedBy: {
        type: Sequelize.INTEGER(50),
        allowNull: true  // This will reference the user who added the department
    }
});

// Export the Department model to use it in other files
module.exports = StoreDepartment;
