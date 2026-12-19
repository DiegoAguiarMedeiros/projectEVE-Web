import EmailIcon from "@mui/icons-material/Email";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SettingsApplicationsIcon from "@mui/icons-material/SettingsApplications";
import SavingsIcon from "@mui/icons-material/Savings";
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import GroupsIcon from "@mui/icons-material/Groups";

import { Paths } from "src/hooks/usePaths";

// ----------------------------------------------------------------------

export function getNavData(paths: Paths) {
  return [
    {
      title: "nav.budget",
      path: paths.home,
      icon: <DashboardIcon />,
    },
    {
      title: "nav.envelopes",
      path: paths.envelopes,
      icon: <EmailIcon />,
    },
    {
      title: "nav.cards",
      path: paths.cards,
      icon: <CreditCardIcon />,
    },
    {
      title: "nav.incomes",
      path: paths.incomes,
      icon: <AttachMoneyIcon />,
    },
    {
      title: "nav.goals",
      path: paths.goals,
      icon: <SavingsIcon />,
    },
    {
      title: "nav.debts",
      path: paths.debts,
      icon: <RemoveCircleIcon />,
    },
    {
      title: "nav.groups",
      path: paths.groups,
      icon: <GroupsIcon />,
    },
    {
      title: "nav.settings",
      path: paths.settings,
      icon: <SettingsApplicationsIcon />,
    },
  ];
}
