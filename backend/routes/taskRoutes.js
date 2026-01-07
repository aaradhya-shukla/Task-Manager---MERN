import express from "express";
import { adminOnly, protect } from "../middlewares/authMiddleware.js";
import {
  getDashboardData,
  getTaskById,
  getTasks,
  getUserDashboardData,
  createTask,
  updateTask,
  deleteTask,
  updateTaskCheckList,
  updateTaskStatus,
} from "../controllers/taskController.js";
const router = express.Router();

router.use(protect);
router.get("/dashboard-data", getDashboardData);
router.get("/user-dashboard-data", getUserDashboardData);
router.get("/", getTasks);
router.get("/:id", getTaskById);
router.post("/", adminOnly, createTask);
router.put("/:id", updateTask);
router.delete("/:id", adminOnly, deleteTask);
router.put("/:id/status", updateTaskStatus);
router.put("/:id/todo", updateTaskCheckList);

export default router;
