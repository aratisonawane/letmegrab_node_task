const sequelize = require('../../config/db');
const { Cart, Product, Order, OrderItem, User } = require('../model');

exports.placeOrder = async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const userId = req.user.userId;
        const { walletPointsUsed } = req.body;

        const cartItems = await Cart.findAll({
            where: { userId },
            include: [{
                model: Product,
                attributes: ['id', 'name', 'price', 'stock']
            }],
            transaction
        });

        if (cartItems.length === 0) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        const user = await User.findByPk(userId, { transaction });
        const pointsToUse = parseFloat(walletPointsUsed) || 0;

        if (pointsToUse > user.walletPoints) {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Insufficient wallet points'
            });
        }

        let totalAmount = 0;
        const orderItemsData = [];

        for (const cartItem of cartItems) {
            const product = cartItem.Product;
            const quantity = cartItem.quantity;

            if (product.stock < quantity) {
                await transaction.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for product: ${product.name}`
                });
            }

            const itemTotal = parseFloat(product.price) * quantity;
            totalAmount += itemTotal;

            orderItemsData.push({
                productId: product.id,
                quantity,
                price: product.price
            });

            product.stock -= quantity;
            await product.save({ transaction });
        }

        const finalTotal = Math.max(0, totalAmount - pointsToUse);

        const order = await Order.create({
            userId,
            totalAmount: finalTotal,
            walletPointsUsed: pointsToUse,
            paymentStatus: 'pending'
        }, { transaction });

        for (const itemData of orderItemsData) {
            await OrderItem.create({
                orderId: order.id,
                productId: itemData.productId,
                quantity: itemData.quantity,
                price: itemData.price
            }, { transaction });
        }

        user.walletPoints -= pointsToUse;
        await user.save({ transaction });

        await Cart.destroy({ where: { userId }, transaction });

        await transaction.commit();

        res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            data: {
                orderId: order.id,
                totalAmount: finalTotal.toFixed(2),
                walletPointsUsed: pointsToUse.toFixed(2),
                paymentStatus: order.paymentStatus
            }
        });
    } catch (error) {
        await transaction.rollback();
        return res.status(500).json({
            success: false,
            message: 'Error placing order',
            error: error.toString()
        });
    }
};


