import type { Theme, SxProps, Breakpoint } from "@mui/material/styles";

import { useEffect, useMemo, useState } from "react";

import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import { useTheme } from "@mui/material/styles";

import { varAlpha } from "src/theme/styles";

import { _langs, _notifications } from "src/_mock";

import { Iconify } from "src/shared/ui/atoms/iconify";
import ConfigSkeleton from "src/shared/ui/atoms/skeleton/ConfigSkeleton";
import { ThemeToggleButton } from "src/shared/ui/atoms/themeSwitch/themeSwitch";
import { MonthYearPickerButton } from "src/shared/ui/molecules/MonthYearPickerButton";
import { useProcessedIncomesMonth } from "src/features/incomes/api/useProcessedIncomesMonth";
import { useTranslation } from "react-i18next";

import { Main } from "src/layouts/dashboard/main";
import { layoutClasses } from "src/layouts/classes";
import { NavMobile, NavDesktop } from "src/layouts/dashboard/nav";
import { getNavData } from "src/layouts/config-nav-dashboard";
import { usePaths } from "src/hooks/usePaths";
import { MenuButton } from "src/layouts/components/menu-button";
import { LayoutSection } from "src/layouts/core/layout-section";
import { HeaderSection } from "src/layouts/core/header-section";
import { AccountPopover } from "src/layouts/components/account-popover";
import { LanguagePopover } from "src/layouts/components/language-popover";
import { NotificationsPopover } from "src/layouts/components/notifications-popover";
import { IncomeStore } from "src/store/useIncomeStore";
import { SelectedMonthYearStore } from "src/store/useSelectedMonthYearStore";
import { useTotalIncomes } from "src/features/incomes/api/useTotalIncomes";
import { Month, ProcessedIncomesMonthResponse } from "src/types/ProcessedIncomes";
import { useMediaQuery } from "@mui/material";
import { useHasDebts } from "src/features/debts/api/useHasDebts";
import { useHasGoals } from "src/features/goals/api/useHasGoals";

// ----------------------------------------------------------------------

export type DashboardLayoutProps = {
  sx?: SxProps<Theme>;
  children: React.ReactNode;
  header?: {
    sx?: SxProps<Theme>;
  };
};

const getLastProcessed = (processed: ProcessedIncomesMonthResponse): { lastProcessedYear: number, lastProcessedMonth: Month } | null => {
  const years = Object.keys(processed)
    .map(Number)
    .filter((y) => Array.isArray(processed[y]) && processed[y].length > 0)
    .sort((a, b) => a - b);

  if (years.length === 0) return null;

  const lastYear = years[years.length - 1];
  const months = [...processed[lastYear]].sort((a, b) => a - b);

  const lastMonth = months[months.length - 1];

  return { lastProcessedYear: lastYear, lastProcessedMonth: lastMonth };
}


export function DashboardLayout({ sx, children, header }: DashboardLayoutProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const paths = usePaths();
  const { setIncome } = IncomeStore();
  const { month, year, setHasMonthProcessed, setNextMonthToProcess, setNextYearToProcess } = SelectedMonthYearStore();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const isSmallDesktop = useMediaQuery(theme.breakpoints.down("xl"));
  const [navOpen, setNavOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(isSmallDesktop);
  const {
    data: processedIncomesMonths,
    isLoading: isLoadingMonths,
    error: errorMonths,
  } = useProcessedIncomesMonth();
  const { hasDebts } = useHasDebts();
  const { hasGoals } = useHasGoals(year, month);

  const filteredNavData = useMemo(
    () => getNavData(paths).filter((item) => {
      if (item.path === paths.debts) return hasDebts;
      if (item.path === paths.goals) return hasGoals;
      return true;
    }),
    [hasDebts, hasGoals, paths]
  );

  const {
    data: totalIncomes,
    isLoading: isLoadingTotal,
    error: errorTotal,
  } = useTotalIncomes();

  useEffect(() => {
    if (totalIncomes?.total != null) {
      setIncome(totalIncomes.total);
    }
  }, [totalIncomes, setIncome]);

  useEffect(() => {
    if (processedIncomesMonths !== undefined) {
      const lastProcessed = getLastProcessed(processedIncomesMonths);
      const hasInfo = lastProcessed !== null;

      // Check if the currently selected month/year is actually in the processed list.
      // A later month being processed does NOT mean the selected month is also processed.
      const isSelectedMonthProcessed =
        hasInfo && (processedIncomesMonths[year]?.includes(month as Month) ?? false);

      setHasMonthProcessed(isSelectedMonthProcessed);

      if (lastProcessed) {
        const { lastProcessedYear, lastProcessedMonth } = lastProcessed;
        if (lastProcessedMonth === 12) {
          setNextMonthToProcess(1);
          setNextYearToProcess(lastProcessedYear + 1);
          return;
        }
        setNextMonthToProcess((lastProcessedMonth + 1) as Month);
        setNextYearToProcess(lastProcessedYear);
      } else {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth() + 1;
        setNextMonthToProcess(currentMonth as Month);
        setNextYearToProcess(currentDate.getFullYear());
      }
    }
  }, [setHasMonthProcessed, setNextMonthToProcess, setNextYearToProcess, processedIncomesMonths, month, year])


  if (isLoadingMonths || isLoadingTotal) {
    return <ConfigSkeleton />;
  }

  if (errorMonths || errorTotal || !processedIncomesMonths || !totalIncomes) {
    return (
      <Box sx={{ width: '100%', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Alert severity="error">Erro ao carregar os dados</Alert>
      </Box>
    )
  }

  const layoutQuery: Breakpoint = "lg";

  return (
    <LayoutSection
      headerSection={
        <HeaderSection
          layoutQuery={layoutQuery}
          slotProps={{
            container: {
              maxWidth: false,
              sx: { px: { [layoutQuery]: 5 }, },

            },
          }}
          sx={{
            borderBottom: `1px solid var(--layout-nav-border-color, ${varAlpha(theme.palette.grey["500Channel"], 0.12)})`,
            ...header?.sx,
          }}
          slots={{
            centerArea: <MonthYearPickerButton data={processedIncomesMonths} />,
            leftArea: (
              <>
                <MenuButton
                  onClick={() => setNavOpen(true)}
                  sx={{
                    ml: -1,
                    [theme.breakpoints.up(layoutQuery)]: { display: "none" }
                  }}
                />
                <NavMobile data={filteredNavData} open={navOpen} onClose={() => setNavOpen(false)} />
              </>
            ),
            rightArea: (
              <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                {/* <NotificationsPopover data={_notifications} /> */}
                <ThemeToggleButton showComponent={!isMobile}/>
                <LanguagePopover showComponent={!isMobile} data={_langs} />

                <AccountPopover
                  data={[
                    {
                      label: t('account.profile'),
                      href: paths.profile,
                      icon: <Iconify width={22} icon="solar:shield-keyhole-bold-duotone" />,
                      isLink: true
                    }
                  ]}
                />
              </Box>
            ),
          }}
        />
      }
      /** **************************************
       * Sidebar
       *************************************** */
      sidebarSection={
        <NavDesktop
          data={filteredNavData}
          layoutQuery={layoutQuery}
          collapsed={navCollapsed}
          onToggleCollapse={() => setNavCollapsed(prev => !prev)}
          sx={{
            boxShadow: "none",
          }}
        />
      }
      /** **************************************
       * Footer
       *************************************** */
      footerSection={null}
      /** **************************************
       * Style
       *************************************** */
      cssVars={{
        "--layout-nav-vertical-width": navCollapsed ? "72px" : "300px",
        "--layout-dashboard-content-pt": theme.spacing(1),
        "--layout-dashboard-content-pb": theme.spacing(8),
        "--layout-dashboard-content-px": theme.spacing(5),
      }}
      sx={{
        [`& .${layoutClasses.hasSidebar}`]: {
          [theme.breakpoints.up(layoutQuery)]: {
            pl: "var(--layout-nav-vertical-width)",
          },
        },
        ...sx,
      }}
    >
      <Main>{children}</Main>
    </LayoutSection>
  );
}
