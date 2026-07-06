const tbl = require("./TableName");
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");

const StoreIssuePersonList = sequelize.define(tbl.TBL_STORE_ISSUE_PERSON, {
    id: {
        type: Sequelize.INTEGER(50),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    issuePersonName: {
        type: Sequelize.STRING(255),
        trim: true,
        allowNull: false
    },
    ADDED_BY: {
        type: Sequelize.INTEGER(50),
        allowNull: true
    },
    createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW  // Auto-generated timestamp for record creation
    }
});

module.exports = StoreIssuePersonList;