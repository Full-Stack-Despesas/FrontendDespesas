import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layout/RootLayout";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import AuthValidator from "../components/AuthValidator";
import NotFoundPage from "../pages/NotFoundPage";
import ExpensesPage from "../pages/ExpensesPage";
import CategoriesPage from "../pages/CategoriesPage";
import DashboardPage from "../pages/DashboardPage";
import InfraPage from "../pages/InfraPage";

export const router = createBrowserRouter([
    {
        path: '/login',
        element: <LoginPage/>
    },
    {
        element: <AuthValidator/>,
        children: [
            {
                path: '/',
                element: <RootLayout/>,
                errorElement: <NotFoundPage/>,
                children: [
                    { index: true, element: <HomePage /> },
                    { path: 'expenses', element: <ExpensesPage /> },
                    { path: 'categories', element: <CategoriesPage/>},
                    { path: 'dashboard', element: <DashboardPage /> },
                    { path: 'infra', element: <InfraPage /> },
                    { path: '*', element: <NotFoundPage /> }
                ],
            },
        ],
    },
])