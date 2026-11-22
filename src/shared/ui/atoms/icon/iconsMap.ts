import type React from "react";
import AttachMoney from "@mui/icons-material/AttachMoney";
import CallMade from "@mui/icons-material/CallMade";
import Savings from "@mui/icons-material/Savings";
import SouthEast from "@mui/icons-material/SouthEast";

export const iconsMap: Record<string, React.ElementType | undefined> = {
    AttachMoneyIcon: AttachMoney,
    CallMadeIcon: CallMade,
    SavingsIcon: Savings,
    SouthEastIcon: SouthEast,
};
