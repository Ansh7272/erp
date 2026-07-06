const tbl = require("./TableName");  // Reference to the table name constants
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");  // Import sequelize instance

const StoreDepartmentList = sequelize.define(tbl.TBL_STORE_DEPARTMENT, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    departmentName: {
        type: Sequelize.STRING(255),
        allowNull: false
    },
    departmentAddress: {
        type: Sequelize.TEXT,
        allowNull: true  // Assuming department address may not always be required
    },
    departmentCode: {
        type: Sequelize.STRING(255),
        allowNull: false
    },
    addedBy: {
        type: Sequelize.INTEGER(50),
        allowNull: false  // This will reference the user who added the department
    },
    createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW  // Auto-generated timestamp for record creation
    }
});

// Export the DepartmentList model to use it in other files
module.exports = StoreDepartmentList;
