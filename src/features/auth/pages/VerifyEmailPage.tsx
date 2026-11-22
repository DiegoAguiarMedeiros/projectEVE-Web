import { CONFIG } from "src/config-global";
import { VerifyEmailView } from "src/features/auth/components/organisms";

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Verificar E-mail - ${CONFIG.appName}`}</title>
      <VerifyEmailView />
    </>
  );
}
