const {Category} = require("../models");


const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({attributes: ['id', 'name']});

        res.status(200).json({message: 'Successful', categories})

    } catch (err) {
        res.status(500).json({message: 'Eternal server error', error: err});
        console.error(err)
    }
}

const getCategoryById = async (req, res) => {
    try {
        const id = req.params.id;

        const category = await Category.findByPk(id, {attributes: ['id', 'name']});

        res.status(200).json({message: 'Successful', category})

    } catch (err) {
        res.status(500).json({message: 'Eternal server error', error: err});
        console.error(err)
    }
}

module.exports = {getAllCategories, getCategoryById}