const Joi = require('joi');

const createProductSchema = Joi.object({
    name: Joi.string().min(2).max(200).required().messages({
        'string.empty': 'Product name is required',
        'string.min': 'Product name must be at least 2 characters',
        'string.max': 'Product name must not exceed 200 characters'
    }),
    description: Joi.string().allow('', null).optional().messages({
        'string.base': 'Description must be a string'
    }),
    price: Joi.number().positive().required().messages({
        'number.base': 'Price must be a number',
        'number.positive': 'Price must be a positive number',
        'any.required': 'Price is required'
    }),
    stock: Joi.number().integer().min(0).required().messages({
        'number.base': 'Stock must be a number',
        'number.integer': 'Stock must be an integer',
        'number.min': 'Stock cannot be negative',
        'any.required': 'Stock is required'
    })
});

const validateCreateProduct = (req, res, next) => {
    const { error } = createProductSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};


module.exports = {
    validateCreateProduct
};

