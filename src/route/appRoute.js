const appRoute = require('@forkjs/group-router');
const authController = require('../controller/authController');
const cartController = require('../controller/cartController');
const orderController = require('../controller/orderController');
const paymentController = require('../controller/paymentController');
const productController = require('../controller/productController');
const { validateRegister, validateLogin } = require('../validation/authValidation');
const { validateAddToCart } = require('../validation/cartValidation');
const { validatePlaceOrder, validatePaymentStatus } = require('../validation/orderValidation');
const { validateCreateProduct } = require('../validation/productValidation');
const { authenticateToken } = require('../middleware/authHelper');

appRoute.group('/auth', () => {
    appRoute.post('/register', authController.register, validateRegister);
    appRoute.post('/login', authController.login, validateLogin);
});

appRoute.group('/product', () => {
    appRoute.post('/create', productController.createProduct, [authenticateToken, validateCreateProduct]);
    appRoute.get('/list', productController.getAllProducts);
});

appRoute.group('/cart', () => {
    appRoute.post('/add', cartController.addToCart, [authenticateToken, validateAddToCart]);
    appRoute.get('/view', cartController.getCart, authenticateToken);
    appRoute.post('/calculate', cartController.calculateTotal, [authenticateToken, validatePlaceOrder]);
});

appRoute.group('/order', () => {
    appRoute.post('/place', orderController.placeOrder, [authenticateToken, validatePlaceOrder]);
});

appRoute.group('/payment', () => {
    appRoute.put('/status/:orderId', paymentController.updatePaymentStatus, [authenticateToken, validatePaymentStatus]);
    appRoute.get('/order/:orderId', paymentController.getOrderDetails, authenticateToken);
});

module.exports = appRoute.router;
