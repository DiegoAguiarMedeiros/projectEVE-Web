import { Navigate, useLocation } from "react-router-dom";
import { useUser } from "src/features/profile/api/useUser";
import { usePaths } from "src/hooks/usePaths";
import { useRealtimeSync } from "src/shared/hooks/useRealtimeSync";
import { SyncConflictsModal } from "src/features/sync/components/SyncConflictsModal";

export const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { data: user, isLoading, isError, error } = useUser();
  const location = useLocation();
  const paths = usePaths();

  useRealtimeSync(user?.id);

  if (isLoading || isLoading === null) {
    return null;
  }

  if (isError || error || !user) {
    return <Navigate to={paths.signIn} replace />;
  }

  if (!user.isRegistrationComplete && location.pathname !== paths.completeRegistration) {
    return <Navigate to={paths.completeRegistration} replace />;
  }

  if (user.isRegistrationComplete && location.pathname === paths.completeRegistration) {
    return <Navigate to={paths.home} replace />;
  }

  return (
    <>
      {children}
      <SyncConflictsModal />
    </>
  );
};
