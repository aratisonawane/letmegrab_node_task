const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../model');

exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Email already registered'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            walletPoints: 100.00
        });

        return res.status(201).json({
            success: true,
            message: 'User registered successfully. Please login to get access token.',
            data: {
                user: {
                    id: newUser.id,
                    name: newUser.name,
                    email: newUser.email,
                    walletPoints: newUser.walletPoints
                }
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error during registration',
            error: error.toString()
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email },
            process.env.JWT_SECRET || ' ',
            { expiresIn: '24h' }
        );

         return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    walletPoints: user.walletPoints
                },
                token
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error during login',
            error: error.toString()
        });
    }
};


