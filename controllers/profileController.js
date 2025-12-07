const User = require('../models/User');

// Get user profile
exports.getProfile = async (req, res) => {
    try {
        // Get user details
        const user = await User.findById(req.userId);
        
        if (!user) {
            return res.status(404).send('User not found');
        }
        
        // Render profile page with real user data
        res.render('profile/index', {
            user: user
        });
    } catch (error) {
        console.error('Error fetching profile:', error);
        res.status(500).send('Error loading profile');
    }
};

// Update user profile
exports.updateProfile = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address } = req.body;
        
        // In a real application, you would update the user's profile in the database
        // For now, we'll just send a success response
        
        res.json({
            success: true,
            message: 'Profile updated successfully!'
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
};

// Change password
exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        
        // In a real application, you would:
        // 1. Verify the current password
        // 2. Hash the new password
        // 3. Update the user's password in the database
        // For now, we'll just send a success response
        
        res.json({
            success: true,
            message: 'Password changed successfully!'
        });
    } catch (error) {
        console.error('Error changing password:', error);
        res.status(500).json({
            success: false,
            message: 'Error changing password'
        });
    }
};