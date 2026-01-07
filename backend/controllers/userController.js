import User from "../models/User.js";
import Task from "../models/Task.js";
import bcrypt from "bcryptjs"

// @desc get all users (admin only)
// @route GET /api/users
// @access Private(admin)

export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({
            role: 'member'
        }).select('-password');

        //Add task count to each user
        const usersWithTaskCounts = await Promise.all(users.map(async (user) => {
            const pendingTasks = await Task.countDocuments({
                assignedTo: user._id,
                status: "Pending"
            });
            const inProgressTasks = await Task.countDocuments({
                assignedTo: user._id,
                status: "In Progress"
            });
            const completedTasks = await Task.countDocuments({
                assignedTo: user._id,
                status: "Completed"
            });

            return {
                ...user._doc,
                pendingTasks,
                inProgressTasks,
                completedTasks
            }
        }));

        res.status(200).json(usersWithTaskCounts);

    } catch (error) {
        console.error("error in getUsers controller", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        })
    }
}

// @desc get a user (admin only)
// @route GET /api/users/:id
// @access Private
export const getUserById = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if(!user) return res.status(404).json({
            success: false,
            message: "user not found!"
        })
        res.status(200).json(user)
    } catch (error) {
        console.error("error in getUserById controller", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        })
    }
}
