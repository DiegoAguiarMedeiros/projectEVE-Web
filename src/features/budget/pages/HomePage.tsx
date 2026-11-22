import { useTranslation } from "react-i18next";
import { CONFIG } from "src/config-global";
import { useListEnvelopesWithAmount } from "src/features/envelopes/api/useListEnvelopesWithAmount";
import { NoEnvelopeView } from "src/features/envelopes/components/molecules";

import { OverviewAnalyticsView } from "src/features/budget/pages";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
// ----------------------------------------------------------------------

export default function Page() {
  const { t } = useTranslation();
  const { month, year, hasMonthProcessed } = SelectedMonthYearStore();
  const { data: envelopes, isLoading: envelopesIsLoading, error: envelopesError } = useListEnvelopesWithAmount(year, month);

  if (!hasMonthProcessed) {
    return (<NoEnvelopeView title={t('home.no_envelopes_title')} description={t('home.no_envelopes_not_processed')} />)
  }
  return (
    <>
      <title> {`Dashboard - ${CONFIG.appName}`}</title>

      <OverviewAnalyticsView envelopes={envelopes || []} />
    </>
  );
}
