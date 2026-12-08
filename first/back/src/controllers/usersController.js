const {User} = require("../models");



const getUserNameById = async (req, res) => {
    try {
        const id = req.params.id;

        const {fullName} = await User.findByPk(id, {attributes: ['fullName']});

        res.status(200).json({message: 'Successful', fullName})

    } catch (err) {
        res.status(500).json({message: 'Eternal server error', error: err});
        console.error(err)
    }
}

module.exports = {getUserNameById}