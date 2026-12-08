const express = require("express");

const {getUserNameById} = require("../controllers/usersController");

const router = express.Router();

router.get('/', getUserNameById)

module.exports = router