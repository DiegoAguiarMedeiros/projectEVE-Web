
import { CONFIG } from "src/config-global";

import { NotFoundView } from "src/features/error/components/organisms";

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
        <title> {`404 page not found! | Error - ${CONFIG.appName}`}</title>

      <NotFoundView />
    </>
  );
}
