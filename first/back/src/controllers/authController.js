const {User} = require("../models");


const login = async (req, res) => {

    const loginData = req.body
    try {
        const user = await User.findOne({
            where: loginData,
            attributes: ["id", "login", "fullName", "role_code", "role_name"]
        })

        if (!user) {
            res.status(404).json('User not found')
            return;
        }

        res.status(200).json({message: 'Login successful', user})
    } catch (err) {
        res.status(500).json({message: 'Eternal server error', error: err})
        console.error(err)
    }
}

module.exports = {login}