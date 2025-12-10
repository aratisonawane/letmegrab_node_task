const Joi = require('joi');

const placeOrderSchema = Joi.object({
    walletPointsUsed: Joi.number().min(0).optional().messages({
        'number.base': 'Wallet points must be a number',
        'number.min': 'Wallet points cannot be negative'
    })
});

const paymentStatusSchema = Joi.object({
    paymentStatus: Joi.string().valid('success', 'failed').required().messages({
        'any.only': 'Payment status must be either success or failed',
        'any.required': 'Payment status is required'
    })
});

const validatePlaceOrder = (req, res, next) => {
    const { error } = placeOrderSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};

const validatePaymentStatus = (req, res, next) => {
    const { error } = paymentStatusSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0].message
        });
    }
    next();
};

module.exports = {
    validatePlaceOrder,
    validatePaymentStatus
};

