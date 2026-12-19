import { lazy, Suspense } from "react";
import { Outlet, Navigate, useRoutes, useLocation } from "react-router-dom";

import Box from "@mui/material/Box";
import LinearProgress, { linearProgressClasses } from "@mui/material/LinearProgress";

import { varAlpha } from "src/theme/styles";
import { AuthLayout } from "src/layouts/auth";
import { SimpleLayout } from "src/layouts/simple";
import { DashboardLayout } from "src/layouts/dashboard";
import { NavlessLayout } from "src/layouts/navless";
import { PrivateRoute } from "./PrivateRoute";
import { LangRouteWrapper } from "./components";
import { SUPPORTED_LANGS, NON_DEFAULT_LANGS, ROUTE_SEGMENTS, SupportedLang, getPath } from "./paths";

// Redirects unknown URLs to the not-found page, inferring lang from the URL.
function NotFoundRedirect() {
  const { pathname } = useLocation();
  const firstSegment = pathname.split("/")[1] ?? "";
  const urlLang: SupportedLang = (NON_DEFAULT_LANGS as string[]).includes(firstSegment)
    ? (firstSegment as SupportedLang)
    : SUPPORTED_LANGS[0];
  return <Navigate to={getPath(urlLang, 'notFound')} replace />;
}

// ----------------------------------------------------------------------

export const HomePage = lazy(() => import("src/features/budget/pages/HomePage"));
export const EnvelopePage = lazy(() => import("src/features/envelopes/pages/EnvelopePage"));
export const CardsPage = lazy(() => import("src/features/cards/pages/CardsPage"));
export const SignInPage = lazy(() => import("src/features/auth/pages/SignInPage"));
export const IncomesPage = lazy(() => import("src/features/incomes/pages/IncomesPage"));
export const SettingsPage = lazy(() => import("src/features/settings/pages/SettingsPage"));
export const ProfilePage = lazy(() => import("src/features/profile/pages/ProfilePage"));
export const CompleteRegistration = lazy(() => import("src/features/settings/pages/CompleteRegistrationPage"));
export const Registration = lazy(() => import("src/features/auth/pages/RegistrationPage"));
export const GoalsPage = lazy(() => import("src/features/goals/pages/GoalsPage"));
export const DebtsPage = lazy(() => import("src/features/debts/pages/DebtsPage"));
export const GroupsPage = lazy(() => import("src/features/groups/pages/GroupsPage"));
export const GroupSharesSettingsPage = lazy(() => import("src/features/groups/pages/GroupSharesSettingsPage"));
export const GroupMemberSharedPage = lazy(() => import("src/features/groups/pages/GroupMemberSharedPage"));
export const ReallocationPage = lazy(() => import("src/features/envelopes/pages/ReallocationPage"));
export const Page404 = lazy(() => import("src/features/error/pages/Page404"));
export const VerifyEmailPage = lazy(() => import("src/features/auth/pages/VerifyEmailPage"));
export const ForgotPasswordPage = lazy(() => import("src/features/auth/pages/ForgotPasswordPage"));
export const ResetPasswordPage = lazy(() => import("src/features/auth/pages/ResetPasswordPage"));

// ----------------------------------------------------------------------

const renderFallback = (
  <Box display="flex" alignItems="center" justifyContent="center" flex="1 1 auto">
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.palette.primary.mainChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: "text.primary" },
      }}
    />
  </Box>
);

function buildLangRoutes(lang: SupportedLang) {
  const s = ROUTE_SEGMENTS[lang];
  const isDefault = !NON_DEFAULT_LANGS.includes(lang);

  const children = [
    // Protected routes
    {
      element: (
        <PrivateRoute>
          <Suspense fallback={renderFallback}>
            <Outlet />
          </Suspense>
        </PrivateRoute>
      ),
      children: [
        {
          element: (
            <DashboardLayout>
              <Outlet />
            </DashboardLayout>
          ),
          children: [
            { element: <HomePage />, index: true },
            { path: s.envelopes, element: <EnvelopePage /> },
            { path: s.cards, element: <CardsPage /> },
            { path: s.reallocation, element: <ReallocationPage /> },
            { path: s.incomes, element: <IncomesPage /> },
            { path: s.goals, element: <GoalsPage /> },
            { path: s.debts, element: <DebtsPage /> },
            { path: s.groups, element: <GroupsPage /> },
            { path: `${s.groups}/:groupId/compartilhamentos`, element: <GroupSharesSettingsPage /> },
            { path: `${s.groups}/:groupId/:memberUserId`, element: <GroupMemberSharedPage /> },
            { path: s.settings, element: <SettingsPage /> },
            { path: s.profile, element: <ProfilePage /> },
          ],
        },
        {
          path: s.completeRegistration,
          element: (
            <NavlessLayout>
              <CompleteRegistration />
            </NavlessLayout>
          ),
        },
      ],
    },
    // Public routes
    {
      path: s.signIn,
      element: (
        <AuthLayout>
          <SignInPage />
        </AuthLayout>
      ),
    },
    {
      path: s.registration,
      element: (
        <SimpleLayout>
          <Registration />
        </SimpleLayout>
      ),
    },
    {
      path: s.verifyEmail,
      element: (
        <Suspense fallback={renderFallback}>
          <VerifyEmailPage />
        </Suspense>
      ),
    },
    {
      path: s.forgotPassword,
      element: (
        <AuthLayout>
          <Suspense fallback={renderFallback}>
            <ForgotPasswordPage />
          </Suspense>
        </AuthLayout>
      ),
    },
    {
      path: s.resetPassword,
      element: (
        <AuthLayout>
          <Suspense fallback={renderFallback}>
            <ResetPasswordPage />
          </Suspense>
        </AuthLayout>
      ),
    },
    {
      path: s.notFound,
      element: <Page404 />,
    },
  ];

  // Default lang (pt-BR): pathless layout route — children mount at root level.
  // Other langs: nested under /:lang prefix.
  if (isDefault) {
    return { element: <LangRouteWrapper lang={lang} />, children };
  }
  return { path: lang, element: <LangRouteWrapper lang={lang} />, children };
}

export function Router() {
  return useRoutes([
    ...SUPPORTED_LANGS.map(buildLangRoutes),
    { path: "*", element: <NotFoundRedirect /> },
  ]);
}
