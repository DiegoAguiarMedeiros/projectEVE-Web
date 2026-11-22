
import { useRef, useCallback } from "react";

import { Box } from "@mui/material";
import Grid from "@mui/material/Grid";
import { DashboardContent } from "src/layouts/dashboard";


import { AnalyticsCurrentEnvelopesGraph } from "src/features/budget/components/organisms/AnalyticsCurrentEnvelopes";
import { AnalyticsEnvelopesByYearGraph } from "src/features/budget/components/organisms/AnalyticsEnvelopesByYear";
import { AnalyticsEnvelopesMonthOverviewCards } from "src/features/budget/components/organisms/AnalyticsEnvelopesMonthOverview";
import { useListAnalyticsCurrentEnvelopes } from "src/features/budget/api/useListAnalyticsCurrentEnvelopes";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useListAnalyticsEnvelopesByYear } from "src/features/budget/api/useListAnalyticsEnvelopesByYear";
import { useListAnalyticsEnvelopesMonthOverview } from "src/features/budget/api/useListAnalyticsEnvelopesMonthOverview";
import { useGetUpcomingPendingPayments } from "src/features/transactions/api/useGetUpcomingPendingPayments";
import { useTable } from "src/shared/hooks/useTable";

import { useTranslation } from "react-i18next";
import { Envelopes } from "src/types/Envelopes";
import { UpcomingPendingTransactionsDisplay } from "src/features/budget/components/organisms/UpcomingPendingTransactionsDisplay";

type OverviewAnalyticsViewProps = {
  envelopes: Envelopes[];
}

export function OverviewAnalyticsView({ envelopes }: OverviewAnalyticsViewProps) {
  const { t } = useTranslation();

  const { month, year } = SelectedMonthYearStore();
  const table = useTable();

  const { data: analyticsCurrentEnvelopes, isLoading: analyticsCurrentEnvelopesIsLoading, error: analyticsCurrentEnvelopesError } = useListAnalyticsCurrentEnvelopes(year, month);
  const { data: analyticsEnvelopesMonthOverview, isLoading: analyticsEnvelopesMonthOverviewIsLoading, error: analyticsEnvelopesMonthOverviewError } = useListAnalyticsEnvelopesMonthOverview(year, month);
  const { data: analyticsEnvelopesByYear, isLoading: analyticsEnvelopesByYearIsLoading, error: analyticsEnvelopesByYearError } = useListAnalyticsEnvelopesByYear(year);
  const { data: upcomingPendingTransactions, isLoading: upcomingPendingTransactionsIsLoading, error: upcomingPendingTransactionsError } = useGetUpcomingPendingPayments(table, year, month);

  const goalsEnvelopeId = envelopes.find(e => e.name === 'goals')?.id;
  const filteredTransactions = upcomingPendingTransactions && goalsEnvelopeId
    ? { ...upcomingPendingTransactions, data: upcomingPendingTransactions.data.filter(t => t.envelopeId !== goalsEnvelopeId) }
    : upcomingPendingTransactions;

  return (
    <DashboardContent sx={{ p: 1 }}>
      <Grid container spacing={1}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          sx={{ width: "100%" }}
        >
          <AnalyticsEnvelopesMonthOverviewCards
            analyticsEnvelopesMonthOverview={analyticsEnvelopesMonthOverview}
          />
        </Box>

        <Grid size={{ xs: 12, sm: 6, md: 8 }}
          order={{ xs: 2, sm: 1 }}>
          <AnalyticsEnvelopesByYearGraph
            title={t('overview.budget')}
            subheader={undefined}
            chart={analyticsEnvelopesByYear}
          />
          <UpcomingPendingTransactionsDisplay
            title={t('overview.upcoming_payments.title')}
            envelopes={envelopes}
            transactions={filteredTransactions}
            table={table}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}
          order={{ xs: 1, sm: 2 }}>
          <AnalyticsCurrentEnvelopesGraph
            title={t('overview.envelopes_title')}
            analyticsCurrentEnvelopes={analyticsCurrentEnvelopes}
          />
        </Grid>

        {/* <Grid sx={{
          gridColumn: {
            xs: "span 12",
            sm: "span 6",
            lg: "span 8",
          },
        }}>
          <AnalyticsConversionRates
            title="Conversion rates"
            subheader="(+43%) than last year"
            chart={{
              categories: ["Italy", "Japan", "China", "Canada", "France"],
              series: [
                { name: "2022", data: [44, 55, 41, 64, 22] },
                { name: "2023", data: [53, 32, 33, 52, 13] },
              ],
            }}
          />
        </Grid>

        <Grid sx={{
          gridColumn: {
            xs: "span 12",
            sm: "span 6",
            lg: "span 4",
          },
        }}>
          <AnalyticsCurrentSubject
            title="Current subject"
            chart={{
              categories: ["English", "History", "Physics", "Geography", "Chinese", "Math"],
              series: [
                { name: "Series 1", data: [80, 50, 30, 40, 100, 20] },
                { name: "Series 2", data: [20, 30, 40, 80, 20, 80] },
                { name: "Series 3", data: [44, 76, 78, 13, 43, 10] },
              ],
            }}
          />
        </Grid>

        <Grid sx={{
          gridColumn: {
            xs: "span 12",
            sm: "span 6",
            lg: "span 8",
          },
        }}>
          <AnalyticsNews title="News" list={_posts.slice(0, 5)} />
        </Grid>



        <Grid sx={{
          gridColumn: {
            xs: "span 12",
            sm: "span 6",
            lg: "span 4",
          },
        }}>
          <AnalyticsTrafficBySite
            title="Traffic by site"
            list={[
              { value: "facebook", label: "Facebook", total: 323234 },
              { value: "google", label: "Google", total: 341212 },
              { value: "linkedin", label: "Linkedin", total: 411213 },
              { value: "twitter", label: "Twitter", total: 443232 },
            ]}
          />
        </Grid>

        <Grid sx={{
          gridColumn: {
            xs: "span 12",
            sm: "span 6",
            lg: "span 8",
          },
        }}>
          <AnalyticsTasks title="Tasks" list={_tasks} />
        </Grid> */}
      </Grid>
    </DashboardContent >
  );
}
