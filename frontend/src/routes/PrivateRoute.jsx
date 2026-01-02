import React from 'react'
import { Outlet } from 'react-router'

const PrivateRoute = ({ allowedRoutes }) => {
  return (
    <Outlet />
  )
}

export default PrivateRoute