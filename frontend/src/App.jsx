import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router";

import Login from "./pages/Auth/Login";
import SignUp from "./pages/Auth/SignUp";

import UserDashboard from "./pages/User/UserDashboard";
import MyTasks from "./pages/User/MyTask";
import ViewTaskDetails from "./pages/User/ViewTaskDetails";

import Dashboard from "./pages/Admin/Dashboard";
import CreateTask from "./pages/Admin/CreateTask";
import ManageTasks from "./pages/Admin/ManageTasks";
import ManageUsers from "./pages/Admin/ManageUsers";

import PrivateRoute from './routes/PrivateRoute'

const App = () => {
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Admin Routes */}
          <Route element={<PrivateRoute allowedRoutes={"admin"} />}>
            <Route path="/admin/dashboard" element={<Dashboard />} />
            <Route path="/admin/task" element={<ManageTasks />} />
            <Route path="/admin/create-task" element={<CreateTask />} />
            <Route path="/admin/users" element={<ManageUsers />} />
          </Route>
          {/* User Routes */}
          <Route element={<PrivateRoute allowedRoutes={"admin"} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
            <Route path="/user/tasks" element={<MyTasks />} />
            <Route path="/user/task-details/:id" element={<ViewTaskDetails />} />
          </Route>
        </Routes>
      </Router>
    </div>
  );
};

export default App;
