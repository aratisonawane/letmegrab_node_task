const { Cart, Product} = require('../model');

exports.addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;

        const product = await Product.findByPk(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient stock available'
            });
        }

        const existingCartItem = await Cart.findOne({
            where: { userId, productId }
        });

        if (existingCartItem) {
            const newQuantity = existingCartItem.quantity + quantity;
            if (product.stock < newQuantity) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient stock available'
                });
            }
            existingCartItem.quantity = newQuantity;
            await existingCartItem.save();
        } else {
            await Cart.create({
                userId,
                productId,
                quantity
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Item added to cart successfully',
            
            
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error adding item to cart',
            error: error.toString()
        });
    }
};

exports.getCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        const cartItems = await Cart.findAll({
            where: { userId },
            include: [{
                model: Product,
                attributes: ['id', 'name', 'description', 'price', 'stock']
            }]
        });

        const user = await require('../model').User.findByPk(userId);

        let total = 0;
        const items = cartItems.map(item => {
            const itemTotal = parseFloat(item.Product.price) * item.quantity;
            total += itemTotal;
            return {
                id: item.id,
                productId: item.productId,
                productName: item.Product.name,
                price: item.Product.price,
                quantity: item.quantity,
                subtotal: itemTotal
            };
        });

        return res.status(200).json({
            success: true,
            data: {
                items,
                total: total.toFixed(2),
                walletPoints: parseFloat(user.walletPoints) || 0
            }
        });
    } catch (error) {
       return res.status(500).json({
            success: false,
            message: 'Error fetching cart',
            error: error.toString()
        });
    }
};

exports.calculateTotal = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { walletPointsUsed } = req.body;

        const cartItems = await Cart.findAll({
            where: { userId },
            include: [{
                model: Product,
                attributes: ['id', 'name', 'price', 'stock']
            }]
        });

        if (cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        let total = 0;
        cartItems.forEach(item => {
            total += parseFloat(item.Product.price) * item.quantity;
        });

        const user = await require('../model').User.findByPk(userId);
        const pointsToUse = walletPointsUsed || 0;

        if (pointsToUse > user.walletPoints) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient wallet points'
            });
        }

        const finalTotal = Math.max(0, total - pointsToUse);

        return res.status(200).json({
            success: true,
            data: {
                cartTotal: total.toFixed(2),
                walletPointsUsed: pointsToUse.toFixed(2),
                finalTotal: finalTotal.toFixed(2),
                availableWalletPoints: user.walletPoints
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error calculating total',
            error: error.toString()
        });
    }
};

