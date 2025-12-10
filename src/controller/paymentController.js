const sequelize = require('../../config/db');
const { Order, OrderItem, Product, User } = require('../model');

exports.updatePaymentStatus = async (req, res) => {
    const transaction = await sequelize.transaction();
    
    try {
        const { orderId } = req.params;
        const { paymentStatus } = req.body;

        const order = await Order.findByPk(orderId, { transaction });
        if (!order) {
            await transaction.rollback();
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        if (order.paymentStatus !== 'pending') {
            await transaction.rollback();
            return res.status(400).json({
                success: false,
                message: 'Order payment status already updated'
            });
        }

        if (paymentStatus === 'success') {
            order.paymentStatus = 'success';
            await order.save({ transaction });
            await transaction.commit();

            return res.json({
                success: true,
                message: 'Payment successful',
                data: {
                    orderId: order.id,
                    paymentStatus: order.paymentStatus
                }
            });
        }

        if (paymentStatus === 'failed') {
            const orderItems = await OrderItem.findAll({
                where: { orderId },
                transaction
            });

            for (const item of orderItems) {
                const product = await Product.findByPk(item.productId, { transaction });
                if (product) {
                    product.stock += item.quantity;
                    await product.save({ transaction });
                }
            }

            const user = await User.findByPk(order.userId, { transaction });
            user.walletPoints += order.walletPointsUsed;
            await user.save({ transaction });

            order.paymentStatus = 'failed';
            await order.save({ transaction });

            await transaction.commit();

            return res.status(200).json({
                success: true,
                message: 'Payment failed. Stock and wallet points rolled back',
                data: {
                    orderId: order.id,
                    paymentStatus: order.paymentStatus
                }
            });
        }
    } catch (error) {
        await transaction.rollback();
        res.status(500).json({
            success: false,
            message: 'Error updating payment status',
            error: error.toString()
        });
    }
};

exports.getOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user.userId;

        const order = await Order.findOne({
            where: { id: orderId, userId },
            include: [{
                model: OrderItem,
                include: [{
                    model: Product,
                    attributes: ['id', 'name', 'description', 'price']
                }]
            }]
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                orderId: order.id,
                totalAmount: order.totalAmount,
                walletPointsUsed: order.walletPointsUsed,
                paymentStatus: order.paymentStatus,
                items: order.OrderItems.map(item => ({
                    productName: item.Product.name,
                    quantity: item.quantity,
                    price: item.price,
                    subtotal: (parseFloat(item.price) * item.quantity).toFixed(2)
                })),
                createdAt: order.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching order details',
            error: error.toString()
        });
    }
};


