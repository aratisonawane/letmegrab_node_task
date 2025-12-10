const { Product } = require('../model');

exports.createProduct = async (req, res) => {
    try {
        const { name, description, price, stock } = req.body;

        const product = await Product.create({
            name,
            description,
            price,
            stock
        });

        return res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: {
                id: product.id,
                name: product.name,
                description: product.description,
                price: product.price,
                stock: product.stock
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error creating product',
            error: error.toString()
        });
    }
};

exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            attributes: ['id', 'name', 'description', 'price', 'stock'],
            order: [['createdAt', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            data: products
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.toString()
        });
    }
};

