import Task from "../models/Task.js";
import { PRIORITIES, STATUS } from "../constants/taskConstant.js";

// @desc get all tasks (admin: all tasks, user: only assigned tasks)
// @route GET /api/tasks/
// @access Private

export const getDashboardData = async (req, res, next) => {
  try {
    //fetch stats
    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({
      status: STATUS.Pending,
    });
    const completedTasks = await Task.countDocuments({
      status: STATUS.Completed,
    });
    const inProgressTasks = await Task.countDocuments({
      status: STATUS.In_Progress,
    });

    const overdueTasks = await Task.countDocuments({
      status: { $ne: STATUS.Completed },
      dueDate: { $lt: new Date() },
    });

    // ensure all possible statuses are included
    const taskStatuses = [STATUS.Completed, STATUS.In_Progress, STATUS.Pending];
    const taskDistributionRaw = await Task.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const taskDistribution = taskStatuses.reduce((acc, status) => {
      const fromattedKey = status.replace(/\s+/g, ""); //Remove space from response keys
      acc[fromattedKey] =
        taskDistributionRaw.find((item) => item._id === status)?.count || 0;
      return acc;
    }, {});

    taskDistribution["All"] = totalTasks;

    // Ensure all priority levels are included

    const taskPriorities = [PRIORITIES.High, PRIORITIES.Low, PRIORITIES.Medium];
    const taskPriorityLevelRaw = await Task.aggregate([
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
        },
      },
    ]);
    const taskPriorityDistribution = taskPriorities.reduce((acc, priority) => {
      const fromattedKey = priority.replace(/\s+/g, ""); //Remove space from response keys
      console.log("priorities", fromattedKey);
      acc[fromattedKey] =
        taskPriorityLevelRaw.find((item) => item._id === priority)?.count || 0;
      return acc;
    }, {});
    console.log(taskPriorityLevelRaw), console.log(taskPriorityDistribution);
    // fetch recent 10 tasks
    const recentTasks = await Task.find()
      .find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status priority dueDate createdAt");

    res.status(200).json({
      statistics: {
        totalTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
        overdueTasks,
      },
      charts: {
        taskDistribution,
        taskPriorityDistribution,
      },
      recentTasks,
    });
  } catch (error) {
    console.error("error in getDashboardData controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc get a task by id (admin: all tasks, user: only assigned tasks)
// @route GET /api/tasks/:id
// @access Private
export const getUserDashboardData = async (req, res, next) => {
  try {
    const userId = req.user._id;
    console.log("user name and role", req.user.name, req.user.role);
    // fetching stats for specific user

    const totalTasks = await Task.countDocuments({
      assignedTo: userId,
    });
    const pendingTasks = await Task.countDocuments({
      assignedTo: userId,
      status: STATUS.Pending,
    });
    const completedTasks = await Task.countDocuments({
      assignedTo: userId,
      status: STATUS.Completed,
    });
    const inProgressTasks = await Task.countDocuments({
      assignedTo: userId,
      status: STATUS.In_Progress,
    });
    const overdueTasks = await Task.countDocuments({
      assignedTo: userId,
      status: { $ne: STATUS.Completed },
      dueDate: { $lt: new Date() },
    });
    const taskStatus = [STATUS.Completed, STATUS.In_Progress, STATUS.Pending];
    const taskDistributionRaw = await Task.aggregate([
      {
        $match: {
          assignedTo: userId,
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const taskDistribution = taskStatus.reduce((acc, status) => {
      const fromattedKey = status.replace(/\s+/g, "");
      acc[fromattedKey] =
        taskDistributionRaw.find((item) => item._id === status)?.count || 0;
      return acc;
    }, {});

    taskDistribution["All"] = totalTasks;

    const priorities = [PRIORITIES.High, PRIORITIES.Low, PRIORITIES.Medium];
    const taskPriorityLevelRaw = await Task.aggregate([
      {
        $match: {
          assignedTo: userId,
        },
      },
      {
        $group: {
          _id: "$priority",
          count: { $sum: 1 },
        },
      },
    ]);

    const taskPriorityDistribution = priorities.reduce((acc, priority) => {
      const fromattedKey = priority.replace(/\s+/g, "");
      acc[fromattedKey] =
        taskPriorityLevelRaw.find((item) => item._id === priority)?.count || 0;
      return acc;
    }, {});

    // fetch recent 10 tasks
    const recentTasks = await Task.find({
      assignedTo: userId,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("title status priority createdAt dueDate");

    res.status(200).json({
      statistics: {
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
      },
      charts: {
        taskDistribution,
        taskPriorityDistribution,
      },
      recentTasks,
    });
  } catch (error) {
    console.error("error in getDashboardData controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc get all tasks  (admin: all tasks, user: only assigned tasks)
// @route GET /api/tasks/
// @access Private
export const getTasks = async (req, res, next) => {
  try {
    const { status } = req.query;
    let filter = {};

    if (status) {
      filter.status = status;
    }

    let tasks;

    if (req.user.role === "admin") {
      tasks = await Task.find(filter).populate(
        "assignedTo",
        "name email profileImageUrl"
      );
    } else {
      tasks = await Task.find({
        ...filter,
        assignedTo: req.user._id,
      }).populate("assignedTo", "name email profileImageUrl");
    }

    // add completed todochecklist count to each task
    tasks = await Promise.all(
      tasks.map(async (task) => {
        const completedCount = task.todoCheckList.filter(
          (item) => item.status === "completed"
        ).length;
        return {
          ...task._doc,
          completedTodoCount: completedCount,
        };
      })
    );

    // status summary counts

    const allTasks = await Task.countDocuments(
      req.user.role === "admin" ? {} : { assignedTo: req.user._id }
    );

    const pendingTasks = await Task.countDocuments({
      ...filter,
      status: "Pending",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    const inProgressTasks = await Task.countDocuments({
      ...filter,
      status: "In Progress",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    const completedTasks = await Task.countDocuments({
      ...filter,
      status: "Completed",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    res.status(200).json({
      tasks,
      statusSummary: {
        all: allTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
      },
    });
  } catch (error) {
    console.error("error in get all tasks controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc get a task by id (admin: all tasks, user: only assigned tasks)
// @route GET /api/tasks/:id
// @access Private
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    if (!task)
      return res.status(404).json({
        success: false,
        message: "Task not found!",
      });

    res.status(200).json(task);
  } catch (error) {
    console.error("error in get task controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc get a task by id (admin: all tasks, user: only assigned tasks)
// @route POST /api/tasks/
// @access Private
export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      attachments,
      todoCheckList,
    } = req.body;

    if (!Array.isArray(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "assignedTo needs to be an array of userIds",
      });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo,
      createdBy: req.user._id,
      attachments,
      todoCheckList,
    });

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("error in create task controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc UPDATE task by id
// @route PUT /api/tasks/:id
// @access Private
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task)
      return res.status(404).json({
        success: false,
        message: "task not found!",
      });

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.todoCheckList = req.body.todoCheckList || task.todoCheckList;
    task.attachments = req.body.attachments || task.attachments;

    if (req.body.assignedTo) {
      if (!Array.isArray(req.body.assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "assigned to must be an array of user ids",
        });
      }
    }
    task.assignedTo = req.body.assignedTo;
    const updatedTask = await task.save();
    res.status(201).json({
      message: "Task updated successfully",
      updatedTask,
    });
  } catch (error) {
    console.error("error in getDashboardData controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc DELETE a task by id (admin: all tasks, user: only assigned tasks)
// @route DELETE /api/tasks/:id
// @access Private
export const deleteTask = async (req, res, next) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);
    if (!deletedTask)
      return res.status(404).json({
        success: false,
        message: "task not found!",
      });

    res.status(200).json({
      message: "task deleted successfully",
    });
  } catch (error) {
    console.error("error in getDashboardData controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc update a task status by id (admin: all tasks, user: only assigned tasks)
// @route PUT  /api/tasks/:id/status
// @access Private
export const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task)
      return res.status(404).json({
        success: false,
        message: "task not found!",
      });

    const isAssigned = task.assignedTo.some(
      (userId) => userId.toString() === req.user._id.toString()
    );

    if (!isAssigned && req.user.role != "admin") {
      return res.status(403).json({
        success: false,
        message: "not authorized",
      });
    }

    task.status = req.body.status || task.status;

    if (task.status === "Completed") {
      task.todoCheckList.forEach((item) => (item.completed = true));
      task.progress = 100;
    }

    await task.save();
    res.status(200).json({
      message: "task status updated successfully",
      task,
    });
  } catch (error) {
    console.error("error in getDashboardData controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// @desc get a task by id (admin: all tasks, user: only assigned tasks)
// @route GET /api/tasks/:id/todo
// @access Private
export const updateTaskCheckList = async (req, res, next) => {
  try {
    const { todoCheckList } = req.body;
    const task = await Task.findById(req.params.id);

    if (!task)
      return res.status(404).json({
        success: false,
        message: "task not found!",
      });

    if (!task.assignedTo.includes(req.user._id) && req.user.role != "admin") {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update checklist",
      });
    }

    task.todoCheckList = todoCheckList;

    //Auto-update progress based on checklist completion
    const completedCount = todoCheckList.filter(
      (todo) => todo.completed
    ).length;

    const totalItems = task.todoCheckList.length;
    task.progress =
      totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

    //auto-mark task as completed if all items are checked
    if (task.progress === 100) {
      task.status = "Completed";
    } else if (task.progress > 0) {
      task.status = "In Progress";
    } else {
      task.status = "Pending";
    }
    await task.save();

    const updatedTask = await Task.findById(req.params.id).populate(
      "assignedTo",
      "name email profileImageUrl"
    );

    res.json({
      message: "Task check list updated",
      updatedTask,
    });
  } catch (error) {
    console.error("error in update task check list controller", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
