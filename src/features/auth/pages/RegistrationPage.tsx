import { CONFIG } from "src/config-global";

import { RegistrationView } from "src/features/auth/components/organisms";

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
        <title> {`Cadastro - ${CONFIG.appName}`}</title>

      <RegistrationView />
    </>
  );
}
