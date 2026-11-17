import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { AdminLayout } from '@/layouts/AdminLayout'
import { MainLayout } from '@/layouts/MainLayout'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import { ForbiddenPage, NotFoundPage } from '@/pages/StatusPages'
import { GuestOnly, RequireAuth } from './guards'

// Сторінки підвантажуються ліниво — адмінка з графіками не потрапляє в бандл клієнта.
const HomePage = lazy(() => import('@/pages/client/HomePage'))
const RoomsPage = lazy(() => import('@/pages/client/RoomsPage'))
const RoomDetailsPage = lazy(() => import('@/pages/client/RoomDetailsPage'))
const AccountPage = lazy(() => import('@/pages/client/AccountPage'))

const DashboardPage = lazy(() => import('@/pages/admin/DashboardPage'))
const AdminBookingsPage = lazy(() => import('@/pages/admin/AdminBookingsPage'))
const AdminRoomsPage = lazy(() => import('@/pages/admin/AdminRoomsPage'))
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'))
const AdminAmenitiesPage = lazy(() => import('@/pages/admin/AdminAmenitiesPage'))
const AdminServicesPage = lazy(() => import('@/pages/admin/AdminServicesPage'))
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'))
const SettingsPage = lazy(() => import('@/pages/admin/SettingsPage'))
const ReportsPage = lazy(() => import('@/pages/admin/ReportsPage'))

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'rooms', element: <RoomsPage /> },
      { path: 'rooms/:id', element: <RoomDetailsPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [{ path: 'account', element: <AccountPage /> }],
      },
      { path: 'forbidden', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin',
    element: (
      <RequireAuth role="admin">
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'bookings', element: <AdminBookingsPage /> },
      { path: 'rooms', element: <AdminRoomsPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'amenities', element: <AdminAmenitiesPage /> },
      { path: 'services', element: <AdminServicesPage /> },
      { path: 'users', element: <AdminUsersPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'reports', element: <ReportsPage /> },
    ],
  },
])
