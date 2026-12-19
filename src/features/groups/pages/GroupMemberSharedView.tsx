import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Grid,
  Stack,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  ArrowBack,
  AttachMoney as AttachMoneyIcon,
  CreditCard as CreditCardIcon,
  Dashboard as DashboardIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  RemoveCircle as RemoveCircleIcon,
  Savings as SavingsIcon,
} from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { DashboardContent } from "src/layouts/dashboard";
import { ChipTabs } from "src/shared/ui/molecules/chip-tabs/ChipTabs";
import { useTable } from "src/shared/hooks/useTable";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { usePaths } from "src/hooks/usePaths";
import { Debts } from "src/types/Debts";
import { Envelopes } from "src/types/Envelopes";
import { Goals } from "src/types/Goals";
import { Pagination } from "src/types/Pagination";
import { Transactions } from "src/types/Transactions";
import {
  SharedAllCreditCardsData,
  SharedAllDebtsData,
  SharedAllEnvelopesData,
  SharedAllGoalsData,
  SharedBudgetData,
  SharedCreditCardData,
  SharedEnvelopeData,
  SharedGoalData,
  SharedIncomeData,
} from "src/types/Groups";
import { AnalyticsEnvelopesMonthOverviewCards } from "src/features/budget/components/organisms/AnalyticsEnvelopesMonthOverview";
import { AnalyticsEnvelopesByYearGraph } from "src/features/budget/components/organisms/AnalyticsEnvelopesByYear";
import { AnalyticsCurrentEnvelopesGraph } from "src/features/budget/components/organisms/AnalyticsCurrentEnvelopes";
import { UpcomingPendingTransactionsDisplay } from "src/features/budget/components/organisms/UpcomingPendingTransactionsDisplay";
import EnvelopeSwiper from "src/features/envelopes/components/organisms/EnvelopeSwiper";
import { CardSwiper } from "src/features/cards/components/organisms/CardSwiper";
import { getCardAccentColor } from "src/features/cards/components/molecules/RealCreditCard";
import { CardsMonthlySummary } from "src/features/transactions/api/TransactionsService";
import { DebtsPageDisplay } from "src/features/debts/components/organisms/DebtsPageDisplay";
import { GoalsPageDisplay } from "src/features/goals/components/organisms/GoalsPageDisplay";
import { ProcessedIncomesDisplay } from "src/features/incomes/components/organisms/ProcessedIncomesDisplay";
import { getEffectivePaidInstallments } from "src/features/debts/utils/debtUtils";
import { useGroupShares, useMyGroups } from "../api/useGroups";

function paginateClient<T>(
  items: T[],
  page: number,
  rowsPerPage: number
): Pagination<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / Math.max(1, rowsPerPage)));
  const start = page * rowsPerPage;
  return {
    data: items.slice(start, start + rowsPerPage),
    totalItems,
    totalPages,
    currentPage: page + 1,
    pageSize: rowsPerPage,
  };
}

export function GroupMemberSharedView() {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  const paths = usePaths();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { groupId, memberUserId } = useParams<{
    groupId: string;
    memberUserId: string;
  }>();
  const { month, year } = SelectedMonthYearStore();

  const { data: groups = [] } = useMyGroups();
  const { data: sharesData } = useGroupShares(groupId, year, month);

  const [activeTab, setActiveTab] = useState(0);
  const [activeEnvelopeIdx, setActiveEnvelopeIdx] = useState(0);
  const [activeCardIdx, setActiveCardIdx] = useState(0);
  const [txTypeFilter, setTxTypeFilter] = useState<string>("both");
  const [cardTxTypeFilter, setCardTxTypeFilter] = useState<string>("both");

  const budgetTable = useTable();
  const envelopeTable = useTable();
  const cardsTable = useTable();
  const debtsTable = useTable();
  const goalsTable = useTable();
  const incomesTable = useTable();

  const group = useMemo(
    () => groups.find((g) => g.id === groupId) ?? null,
    [groups, groupId]
  );

  const member = useMemo(
    () => group?.members.find((m) => m.userId === memberUserId) ?? null,
    [group, memberUserId]
  );

  const memberShares = useMemo(
    () =>
      (sharesData?.sharedWithMe ?? []).filter(
        (s) => s.ownerUserId === memberUserId
      ),
    [sharesData?.sharedWithMe, memberUserId]
  );

  // 1. Orçamento
  const sharedBudget = useMemo<SharedBudgetData | null>(() => {
    const share = memberShares.find((s) => s.resourceType === "budget");
    return share ? (share.data as SharedBudgetData) : null;
  }, [memberShares]);

  // 2. Envelopes
  const sharedEnvelopes = useMemo<SharedEnvelopeData[]>(() => {
    const envShares = memberShares.filter((s) => s.resourceType === "envelope");
    const byId = new Map<string, SharedEnvelopeData>();
    for (const s of envShares) {
      const d = s.data as SharedAllEnvelopesData | SharedEnvelopeData;
      if ("all" in d && d.all && Array.isArray(d.envelopes)) {
        for (const env of d.envelopes) {
          byId.set(env.id, env);
        }
      } else {
        const env = d as SharedEnvelopeData;
        if (env?.id) byId.set(env.id, env);
      }
    }
    return Array.from(byId.values());
  }, [memberShares]);

  // 2b. Cartões
  const sharedCardsBundle = useMemo<{
    cards: SharedCreditCardData[];
    envelopes: Envelopes[];
  }>(() => {
    const cardShares = memberShares.filter((s) => s.resourceType === "credit_card");
    const byId = new Map<string, SharedCreditCardData>();
    let envList: Envelopes[] = [];
    for (const s of cardShares) {
      const d = s.data as SharedAllCreditCardsData | SharedCreditCardData;
      if ("all" in d && d.all && Array.isArray(d.cards)) {
        if (Array.isArray(d.envelopes) && d.envelopes.length > 0) {
          envList = d.envelopes;
        }
        for (const c of d.cards) byId.set(c.id, c);
      } else {
        const c = d as SharedCreditCardData;
        if (Array.isArray(c.envelopes) && c.envelopes.length > 0) {
          envList = c.envelopes;
        }
        if (c?.id) byId.set(c.id, c);
      }
    }
    return { cards: Array.from(byId.values()), envelopes: envList };
  }, [memberShares]);

  const sharedCards = sharedCardsBundle.cards;

  // 3. Dívidas
  const sharedDebts = useMemo<Debts[] | null>(() => {
    const debtShares = memberShares.filter((s) => s.resourceType === "debt");
    if (debtShares.length === 0) return null;
    const byId = new Map<string, Debts>();
    for (const s of debtShares) {
      const d = s.data as SharedAllDebtsData | Debts;
      if ("all" in d && d.all && Array.isArray(d.debts)) {
        for (const debt of d.debts) byId.set(debt.id, debt);
      } else {
        const debt = d as Debts;
        if (debt?.id) byId.set(debt.id, debt);
      }
    }
    return Array.from(byId.values());
  }, [memberShares]);

  // 4. Metas
  const sharedGoalsData = useMemo<{
    goals: Goals[];
    cumulativeTotal: number;
  } | null>(() => {
    const goalShares = memberShares.filter((s) => s.resourceType === "goal");
    if (goalShares.length === 0) return null;
    const byId = new Map<string, Goals>();
    let cumulativeTotal = 0;
    for (const s of goalShares) {
      const d = s.data as SharedAllGoalsData | SharedGoalData;
      if ("all" in d && d.all && Array.isArray(d.goals)) {
        cumulativeTotal = d.cumulativeTotal ?? cumulativeTotal;
        for (const g of d.goals) byId.set(g.id, g);
      } else {
        const g = d as SharedGoalData;
        if (typeof g.cumulativeTotal === "number") {
          cumulativeTotal = g.cumulativeTotal;
        }
        if (g?.id) byId.set(g.id, g);
      }
    }
    return { goals: Array.from(byId.values()), cumulativeTotal };
  }, [memberShares]);

  // 5. Minha Renda
  const sharedIncome = useMemo<SharedIncomeData | null>(() => {
    const share = memberShares.find((s) => s.resourceType === "income");
    return share ? (share.data as SharedIncomeData) : null;
  }, [memberShares]);

  // Auto-select first available tab when shares load
  useEffect(() => {
    const available = [
      Boolean(sharedBudget),
      sharedEnvelopes.length > 0,
      sharedCards.length > 0,
      sharedDebts !== null,
      sharedGoalsData !== null,
      Boolean(sharedIncome),
    ];
    if (!available[activeTab]) {
      const firstIdx = available.findIndex(Boolean);
      if (firstIdx !== -1) setActiveTab(firstIdx);
    }
  }, [
    sharedBudget,
    sharedEnvelopes.length,
    sharedCards.length,
    sharedDebts,
    sharedGoalsData,
    sharedIncome,
    activeTab,
  ]);

  useEffect(() => {
    if (activeEnvelopeIdx >= sharedEnvelopes.length) {
      setActiveEnvelopeIdx(0);
    }
  }, [sharedEnvelopes.length, activeEnvelopeIdx]);

  useEffect(() => {
    if (activeCardIdx >= sharedCards.length) {
      setActiveCardIdx(0);
    }
  }, [sharedCards.length, activeCardIdx]);

  const menuTabs = [
    {
      label: t("nav.budget"),
      index: 0,
      icon: <DashboardIcon fontSize="small" />,
      shared: Boolean(sharedBudget),
    },
    {
      label: t("nav.envelopes"),
      index: 1,
      icon: <EmailIcon fontSize="small" />,
      shared: sharedEnvelopes.length > 0,
    },
    {
      label: t("nav.cards"),
      index: 2,
      icon: <CreditCardIcon fontSize="small" />,
      shared: sharedCards.length > 0,
    },
    {
      label: t("nav.debts"),
      index: 3,
      icon: <RemoveCircleIcon fontSize="small" />,
      shared: sharedDebts !== null,
    },
    {
      label: t("nav.goals"),
      index: 4,
      icon: <SavingsIcon fontSize="small" />,
      shared: sharedGoalsData !== null,
    },
    {
      label: t("nav.incomes"),
      index: 5,
      icon: <AttachMoneyIcon fontSize="small" />,
      shared: Boolean(sharedIncome),
    },
  ];

  const renderNotSharedState = () => (
    <Box
      sx={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 4,
      }}
    >
      <Typography variant="body2" color="text.secondary" align="center">
        {t("groups.share.section_not_shared")}
      </Typography>
    </Box>
  );

  const activeCard = sharedCards[activeCardIdx] ?? null;

  const sharedCardsSummary = useMemo<CardsMonthlySummary>(() => {
    const map: CardsMonthlySummary = {};
    for (const c of sharedCards) {
      map[c.id] = {
        total: c.monthlyTotal ?? 0,
        count: c.transactionCount ?? 0,
      };
    }
    return map;
  }, [sharedCards]);

  const filteredCardTransactions = useMemo<Pagination<Transactions>>(() => {
    const list = (activeCard?.transactions ?? []).filter((tx) =>
      cardTxTypeFilter === "both" ? true : tx.type === cardTxTypeFilter
    );
    return paginateClient(list, cardsTable.page, cardsTable.rowsPerPage);
  }, [activeCard, cardTxTypeFilter, cardsTable.page, cardsTable.rowsPerPage]);

  const activeEnvelope = sharedEnvelopes[activeEnvelopeIdx] ?? null;

  const filteredEnvelopeTransactions = useMemo<Pagination<Transactions>>(() => {
    const list = (activeEnvelope?.transactions ?? []).filter((tx) =>
      txTypeFilter === "both" ? true : tx.type === txTypeFilter
    );
    return paginateClient(list, envelopeTable.page, envelopeTable.rowsPerPage);
  }, [activeEnvelope, txTypeFilter, envelopeTable.page, envelopeTable.rowsPerPage]);

  const budgetUpcomingPaginated = useMemo<Pagination<Transactions> | undefined>(() => {
    if (!sharedBudget) return undefined;
    const goalsEnvelopeId = sharedBudget.envelopes.find((e) => e.name === "goals")?.id;
    const filtered = goalsEnvelopeId
      ? sharedBudget.upcomingPending.filter((tx) => tx.envelopeId !== goalsEnvelopeId)
      : sharedBudget.upcomingPending;
    return paginateClient(filtered, budgetTable.page, budgetTable.rowsPerPage);
  }, [sharedBudget, budgetTable.page, budgetTable.rowsPerPage]);

  const debtsPaginated = useMemo<Pagination<Debts> | undefined>(() => {
    if (!sharedDebts) return undefined;
    return paginateClient(sharedDebts, debtsTable.page, debtsTable.rowsPerPage);
  }, [sharedDebts, debtsTable.page, debtsTable.rowsPerPage]);

  const debtSummary = useMemo(() => {
    if (!sharedDebts) return undefined;
    const totalDebt = sharedDebts.reduce(
      (sum, d) => sum + Number(d.amount) * Number(d.installmentsTotal),
      0
    );
    const totalPaid = sharedDebts.reduce((sum, d) => {
      const paid = getEffectivePaidInstallments(
        Number(d.installmentsPaid),
        Number(d.installmentsTotal),
        month,
        year
      );
      return sum + Number(d.amount) * paid;
    }, 0);
    return {
      totalDebt,
      totalPaid,
      totalRemaining: Math.max(0, totalDebt - totalPaid),
    };
  }, [sharedDebts, month, year]);

  const goalsPaginated = useMemo<Pagination<Goals> | undefined>(() => {
    if (!sharedGoalsData) return undefined;
    return paginateClient(
      sharedGoalsData.goals,
      goalsTable.page,
      goalsTable.rowsPerPage
    );
  }, [sharedGoalsData, goalsTable.page, goalsTable.rowsPerPage]);

  const fallbackGoalsEnvelope = useMemo<Envelopes>(
    () =>
      sharedEnvelopes.find((e) => e.name === "goals") ??
      ({
        id: "goals",
        name: "goals",
        percentage: 0,
        color: theme.palette.primary.main,
        order: 0,
        amount: sharedGoalsData?.cumulativeTotal ?? 0,
        used: 0,
      } as Envelopes),
    [sharedEnvelopes, sharedGoalsData?.cumulativeTotal, theme.palette.primary.main]
  );

  const incomesPaginated = useMemo(() => {
    if (!sharedIncome) return undefined;
    return paginateClient(
      sharedIncome.items,
      incomesTable.page,
      incomesTable.rowsPerPage
    );
  }, [sharedIncome, incomesTable.page, incomesTable.rowsPerPage]);

  return (
    <DashboardContent sx={{ p: 0 }}>
      <Box
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Top bar: Back + Member + 5 sidebar menu tabs */}
        <Box
          sx={{
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ px: 2, pt: 1.25, pb: 0.75 }}
          >
            <Button
              size="small"
              color="inherit"
              startIcon={<ArrowBack />}
              onClick={() =>
                navigate(
                  groupId ? `${paths.groups}?groupId=${groupId}` : paths.groups
                )
              }
            >
              {t("common.back")}
            </Button>

            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: "0.85rem",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontWeight: 700,
              }}
            >
              {(member?.name || "?")[0]?.toUpperCase()}
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {member?.name || ""}
                {group?.name ? ` • ${group.name}` : ""}
              </Typography>
            </Box>
          </Stack>

          {isMobile ? (
            <ChipTabs
              tabs={menuTabs.map((tab) => ({
                label: tab.shared ? tab.label : `🔒 ${tab.label}`,
                index: tab.index,
              }))}
              activeIndex={activeTab}
              onChange={(idx) => {
                if (menuTabs[idx]?.shared) setActiveTab(idx);
              }}
            />
          ) : (
            <Tabs
              value={menuTabs[activeTab]?.shared ? activeTab : false}
              onChange={(_, v) => {
                if (menuTabs[v]?.shared) setActiveTab(v);
              }}
              sx={{ px: 1.5, pb: 0.75, minHeight: 44 }}
              TabIndicatorProps={{ sx: { display: "none" } }}
            >
              {menuTabs.map((tab) => {
                const isBlocked = !tab.shared;
                const isActive = !isBlocked && activeTab === tab.index;
                return (
                  <Tab
                    key={tab.index}
                    disabled={isBlocked}
                    label={
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        sx={{ lineHeight: 1 }}
                      >
                        <Box
                          component="span"
                          sx={{ display: "inline-flex", alignItems: "center" }}
                        >
                          {tab.icon}
                        </Box>
                        <Box component="span">{tab.label}</Box>
                        {isBlocked && (
                          <LockIcon
                            sx={{ fontSize: 16, color: "error.main", ml: 0.5 }}
                          />
                        )}
                      </Stack>
                    }
                    sx={{
                      minHeight: 40,
                      px: 2,
                      py: 0.75,
                      mr: 0.75,
                      borderRadius: 0.75,
                      textTransform: "none",
                      fontWeight: isActive || isBlocked ? 600 : 500,
                      color: "var(--layout-nav-item-color)",
                      ...(isActive && {
                        bgcolor: "var(--layout-nav-item-active-bg)",
                        color: "var(--layout-nav-item-active-color) !important",
                      }),
                      ...(isBlocked && {
                        bgcolor: "var(--layout-nav-item-block-bg)",
                        color: "var(--layout-nav-item-block-color) !important",
                        "&.Mui-disabled": {
                          color: "var(--layout-nav-item-block-color)",
                          opacity: 0.72,
                        },
                      }),
                    }}
                  />
                );
              })}
            </Tabs>
          )}
        </Box>

        {/* Tab 0: Orçamento — exact components from OverviewAnalyticsView */}
        {activeTab === 0 &&
          (sharedBudget ? (
            <Box sx={{ p: 1, flex: 1 }}>
              <Grid container spacing={1}>
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ width: "100%" }}
                >
                  <AnalyticsEnvelopesMonthOverviewCards
                    analyticsEnvelopesMonthOverview={sharedBudget.monthOverview}
                  />
                </Box>

                <Grid size={{ xs: 12, sm: 6, md: 8 }} order={{ xs: 2, sm: 1 }}>
                  <AnalyticsEnvelopesByYearGraph
                    title={t("overview.budget")}
                    subheader={undefined}
                    chart={sharedBudget.envelopesByYear}
                  />
                  <UpcomingPendingTransactionsDisplay
                    title={t("overview.upcoming_payments.title")}
                    envelopes={sharedBudget.envelopes}
                    transactions={budgetUpcomingPaginated}
                    table={budgetTable}
                    readOnly
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 4 }} order={{ xs: 1, sm: 2 }}>
                  <AnalyticsCurrentEnvelopesGraph
                    title={t("overview.envelopes_title")}
                    analyticsCurrentEnvelopes={sharedBudget.currentEnvelopes}
                  />
                </Grid>
              </Grid>
            </Box>
          ) : (
            renderNotSharedState()
          ))}

        {/* Tab 1: Envelopes — exact EnvelopeSwiper component from /envelopes */}
        {activeTab === 1 &&
          (sharedEnvelopes.length > 0 && activeEnvelope ? (
            <EnvelopeSwiper
              envelopes={sharedEnvelopes}
              currentIndex={activeEnvelopeIdx}
              handleSlideClick={setActiveEnvelopeIdx}
              envelopeActived={activeEnvelope.id}
              transactions={filteredEnvelopeTransactions}
              table={envelopeTable}
              activeBorderColor={activeEnvelope.color || theme.palette.primary.main}
              typeFilter={txTypeFilter}
              onTypeFilterChange={setTxTypeFilter}
              readOnly
              summaryOnly={
                activeEnvelope.includeTransactions === false
                  ? {
                      totalIn: activeEnvelope.totalIn ?? 0,
                      totalOut: activeEnvelope.totalOut ?? 0,
                      amount: activeEnvelope.amount ?? 0,
                    }
                  : null
              }
            />
          ) : (
            renderNotSharedState()
          ))}

        {/* Tab 2: Cartões — exact CardSwiper component from /cartoes */}
        {activeTab === 2 &&
          (sharedCards.length > 0 && activeCard ? (
            <CardSwiper
              cards={sharedCards}
              envelopes={
                sharedCardsBundle.envelopes.length > 0
                  ? sharedCardsBundle.envelopes
                  : sharedEnvelopes
              }
              cardsSummary={sharedCardsSummary}
              currentIndex={activeCardIdx}
              handleSlideClick={setActiveCardIdx}
              activeCardId={activeCard.id}
              transactions={filteredCardTransactions}
              table={cardsTable}
              activeBorderColor={getCardAccentColor(activeCard)}
              typeFilter={cardTxTypeFilter}
              onTypeFilterChange={setCardTxTypeFilter}
              readOnly
              hideTransactions={activeCard.includeTransactions === false}
            />
          ) : (
            renderNotSharedState()
          ))}

        {/* Tab 3: Dívidas — exact DebtsPageDisplay component from /dividas */}
        {activeTab === 3 &&
          (sharedDebts !== null ? (
            <DebtsPageDisplay
              debts={debtsPaginated}
              debtSummary={debtSummary}
              envelopes={sharedEnvelopes}
              table={debtsTable}
              readOnly
            />
          ) : (
            renderNotSharedState()
          ))}

        {/* Tab 4: Metas — exact GoalsPageDisplay component from /metas */}
        {activeTab === 4 &&
          (sharedGoalsData !== null ? (
            <GoalsPageDisplay
              goals={goalsPaginated}
              goalsEnvelope={fallbackGoalsEnvelope}
              table={goalsTable}
              readOnly
              cumulativeTotalOverride={sharedGoalsData.cumulativeTotal}
            />
          ) : (
            renderNotSharedState()
          ))}

        {/* Tab 5: Minha Renda — exact ProcessedIncomesDisplay component from /minha-renda */}
        {activeTab === 5 &&
          (sharedIncome ? (
            <ProcessedIncomesDisplay
              processedIncomes={incomesPaginated}
              totalProcessedIncomes={sharedIncome.total}
              table={incomesTable}
              envelopes={sharedIncome.envelopes}
              readOnly
            />
          ) : (
            renderNotSharedState()
          ))}
      </Box>
    </DashboardContent>
  );
}
