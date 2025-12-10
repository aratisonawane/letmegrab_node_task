const Joi = require('joi');

const addToCartSchema = Joi.object({
    productId: Joi.number().integer().positive().required().messages({
        'number.base': 'Product ID must be a number',
        'number.positive': 'Product ID must be a positive number',
        'any.required': 'Product ID is required'
    }),
    quantity: Joi.number().integer().positive().min(1).required().messages({
        'number.base': 'Quantity must be a number',
        'number.positive': 'Quantity must be a positive number',
        'number.min': 'Quantity must be at least 1',
        'any.required': 'Quantity is required'
    })
});

const validateAddToCart = (req, res, next) => {
    const { error } = addToCartSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};

module.exports = {
    validateAddToCart
};

