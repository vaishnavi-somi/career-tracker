const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Update authenticated user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new AppError('User not found', 404));
  }

  const { name, headline, targetRole, location, phone, portfolioUrl } = req.body;

  if (name !== undefined) {
    const trimmedName = String(name).trim();
    if (!trimmedName || trimmedName.length < 2) {
      return next(new AppError('Name must be at least 2 characters long', 400));
    }
    user.name = trimmedName;
  }

  if (headline !== undefined) user.headline = String(headline).trim();
  if (targetRole !== undefined) user.targetRole = String(targetRole).trim();
  if (location !== undefined) user.location = String(location).trim();
  if (phone !== undefined) user.phone = String(phone).trim();
  if (portfolioUrl !== undefined) user.portfolioUrl = String(portfolioUrl).trim();

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    user: updatedUser,
  });
});

module.exports = { updateProfile };
