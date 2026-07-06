const tbl = require("./TableName");
const Sequelize = require("sequelize");
const sequelize = require("../db/db-connection");

const StoreIssuePerson = sequelize.define(tbl.TBL_STORE_ISSUE_PERSON, {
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
    }
});

module.exports = StoreIssuePerson;