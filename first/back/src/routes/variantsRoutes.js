const express = require("express");
const {getAllVariants} = require("../controllers/variantsController");


const router = express.Router();

router.get('/', getAllVariants);

module.exports = router;