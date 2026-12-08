const {Variant} = require("../models");


const getAllVariants = async (req, res) => {
    try {
        const variants = await Variant.findAll(
            {attributes: {exclude: ['createdAt', 'updatedAt']}}
        );

        res.status(200).json({message: 'Success', variants: variants});
    } catch (err) {
        res.status(500).send({message: 'Eternal server error', error: err});
        console.error(err)
    }
}
module.exports = {getAllVariants}