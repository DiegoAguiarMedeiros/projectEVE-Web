import { CONFIG } from "src/config-global";

import { SignInView } from "src/features/auth/components/organisms";

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
        <title> {`Sign in - ${CONFIG.appName}`}</title>

      <SignInView />
    </>
  );
}
