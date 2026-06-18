import { createBrowserRouter } from "react-router-dom";
import AppLayout from "../shared/layout/AppLayout";
import DashboardPage from "../features/dashboard/DashboardPage";
import UserPage from "../features/user/UserPage";
import ProjectPage from "../features/project/ProjectPage";
import StationeryPage from "../features/stationery/StationeryPage";
import OrderPage from "../features/order/OrderPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: "users",
        element: <UserPage />,
      },
      {
        path: "projects",
        element: <ProjectPage />,
      },
      {
        path: "stationery",
        element: <StationeryPage />,
      },
      {
        path: "orders",
        element: <OrderPage />,
      },
    ],
  },
]);
