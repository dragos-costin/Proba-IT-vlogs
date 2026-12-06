import mongoose from 'mongoose'
import express from 'express'
import Vlog from '../models/Vlog.js'
import User from '../models/User.js'

const router = express.Router();

router.get('/me', async (req, res) => {
  try {
    const vlogs = await Vlog.find({ author: req.user._id }).sort({ createdAt: -1 });

    const stats = {
      totalVlogs: vlogs.length,
      totalViews: vlogs.reduce((sum, vlog) => sum + vlog.views, 0),
      totalLikes: vlogs.reduce((sum, vlog) => sum + vlog.likeCount, 0),
    };

    res.status(200).json({
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        phoneNumber: req.user.phoneNumber,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt,
      },
      stats,
      vlogs,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while loading profile' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user ID format' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const vlogs = await Vlog.find({ author: user._id }).sort({ createdAt: -1 });

    const stats = {
      totalVlogs: vlogs.length,
      totalViews: vlogs.reduce((sum, vlog) => sum + vlog.views, 0),
      totalLikes: vlogs.reduce((sum, vlog) => sum + vlog.likeCount, 0),
    };

    res.status(200).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        role: user.role,
        createdAt: user.createdAt,
      },
      stats,
      vlogs,
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error while loading creator profile' });
  }
});

router.patch('/me', async (req, res) => {
  try {
    if (req.body?.email !== undefined) {
      return res.status(400).json({ error: 'Email cannot be changed' });
    }

    const { fullName, phoneNumber } = req.body || {};

    if (fullName === undefined && phoneNumber === undefined) {
      return res.status(400).json({ error: 'Provide fullName or phoneNumber to update' });
    }

    if (fullName !== undefined) req.user.fullName = fullName;
    if (phoneNumber !== undefined) req.user.phoneNumber = phoneNumber;

    // Using .save() ensures User.js schema validators (e.g., 07 phone regex) run
    await req.user.save();

    res.status(200).json({
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        phoneNumber: req.user.phoneNumber,
        email: req.user.email,
        role: req.user.role,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    if (error.code === 11000) {
      return res.status(409).json({ error: 'Phone number is already registered' });
    }

    console.error('Error in PATCH /api/users/me:', error);
    res.status(500).json({ error: 'Server error while updating profile' });
  }
});

router.patch('/me/password', async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body || {};

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        error: 'Current password, new password, and confirmation are required',
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ error: 'New passwords do not match' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        error: 'New password must be different from current password',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ error: errors[0], errors });
    }

    console.error('Error in PATCH /api/users/me/password:', error);
    res.status(500).json({ error: 'Server error while updating password' });
  }
});

router.post("/:id/subscribe", async (req, res) => {
    try {
        const targetUserId = req.params.id
        const currentUserId = req.user._id || req.user.id

        if (String(targetUserId) === String(currentUserId)) {
            return res.status(400).json({ error: "You cannot subscribe to yourself." })
        }

        const [targetUser, currentUser] = await Promise.all([
            User.findById(targetUserId),
            User.findById(currentUserId),
        ])

        if (!targetUser || !currentUser) {
            return res.status(404).json({ error: "User not found." })
        }

        const alreadySubscribed = (currentUser.subscribedTo || []).some(
            (id) => String(id) === String(targetUserId)
        )

        if (alreadySubscribed) {
            currentUser.subscribedTo = currentUser.subscribedTo.filter(
                (id) => String(id) !== String(targetUserId)
            )
            targetUser.subscribers = Math.max(0, (targetUser.subscribers || 0) - 1)
        } else {
            currentUser.subscribedTo.push(targetUser._id)
            targetUser.subscribers = (targetUser.subscribers || 0) + 1
        }

        await Promise.all([currentUser.save(), targetUser.save()])

        res.json({
            subscribed: !alreadySubscribed,
            subscribers: targetUser.subscribers,
            subscribedTo: currentUser.subscribedTo,
        })
    } catch (err) {
        res.status(500).json({ error: "Could not update subscription." })
    }
})

export default router;