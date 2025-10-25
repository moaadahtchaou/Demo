import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Meetings = lazy(() => import('./pages/Meetings'));
const Invitations = lazy(() => import('./pages/Invitations'));
const Agenda = lazy(() => import('./pages/Agenda'));
const Documents = lazy(() => import('./pages/Documents'));
const Minutes = lazy(() => import('./pages/Minutes'));
const Decisions = lazy(() => import('./pages/Decisions'));
const Archive = lazy(() => import('./pages/Archive'));
const Login = lazy(() => import('./pages/Auth/Login'));
const MFA = lazy(() => import('./pages/Auth/MFA'));

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/mfa', element: <MFA /> },
  {
    path: '/',
    element: (
      <AppLayout>
        <Dashboard />
      </AppLayout>
    ),
  },
  {
    path: '/dashboard',
    element: (
      <AppLayout>
        <Dashboard />
      </AppLayout>
    ),
  },
  {
    path: '/meetings',
    element: (
      <AppLayout>
        <Meetings />
      </AppLayout>
    ),
  },
  {
    path: '/invitations',
    element: (
      <AppLayout>
        <Invitations />
      </AppLayout>
    ),
  },
  {
    path: '/agenda',
    element: (
      <AppLayout>
        <Agenda />
      </AppLayout>
    ),
  },
  {
    path: '/documents',
    element: (
      <AppLayout>
        <Documents />
      </AppLayout>
    ),
  },
  {
    path: '/minutes',
    element: (
      <AppLayout>
        <Minutes />
      </AppLayout>
    ),
  },
  {
    path: '/decisions',
    element: (
      <AppLayout>
        <Decisions />
      </AppLayout>
    ),
  },
  {
    path: '/archive',
    element: (
      <AppLayout>
        <Archive />
      </AppLayout>
    ),
  },
]);