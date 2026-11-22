import { CONFIG } from "src/config-global";

import { CompleteRegistrationView } from "src/features/settings/components/organisms";

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
        <title> {`Completar cadastro - ${CONFIG.appName}`}</title>

      <CompleteRegistrationView />
    </>
  );
}
