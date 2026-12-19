import type { Theme, Components } from "@mui/material/styles";
import SvgIcon from "@mui/material/SvgIcon";
import { varAlpha } from "src/theme/styles";

const transition = "background-color 0.03s, color 0.03s, border-color 0.03s";

// ----------------------------------------------------------------------
// MuiCssBaseline para aplicar transição global
const MuiCssBaseline: Components<Theme>["MuiCssBaseline"] = {
  styleOverrides: {
    body: { transition },
    "*": { transition },
  },
};

// ----------------------------------------------------------------------
// Componentes
const MuiBackdrop: Components<Theme>["MuiBackdrop"] = {
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundColor: varAlpha(theme.palette.grey["900Channel"], 0.8),
      transition,
    }),
    invisible: { background: "transparent", transition },
  },
};

const MuiButton: Components<Theme>["MuiButton"] = {
  defaultProps: { disableElevation: true },
  styleOverrides: {
    root: { transition },
    containedInherit: ({ theme }) => ({
      color: theme.palette.common.white,
      backgroundColor: theme.palette.grey[800],
      "&:hover": {
        color: theme.palette.common.white,
        backgroundColor: theme.palette.grey[800],
      },
      transition,
    }),
    sizeLarge: { minHeight: 48 },
  },
};

const MuiCard: Components<Theme>["MuiCard"] = {
  styleOverrides: {
    root: ({ theme }) => ({
      zIndex: 0,
      position: "relative",
      boxShadow: "none",
      borderRadius: Number(theme.shape.borderRadius) * 2,
      transition,
    }),
  },
};

const MuiCardHeader: Components<Theme>["MuiCardHeader"] = {
  defaultProps: {
    titleTypographyProps: { variant: "h6" },
    subheaderTypographyProps: { variant: "body2" },
  },
  styleOverrides: {
    root: ({ theme }) => ({
      padding: theme.spacing(3, 3, 3),
      textAlign: "center",
      transition,
    }),
  },
};

const MuiOutlinedInput: Components<Theme>["MuiOutlinedInput"] = {
  styleOverrides: {
    root: ({ theme }) => ({
      "& input:-webkit-autofill": {
        WebkitBoxShadow: "0 0 0 1000px transparent inset",
        WebkitTextFillColor: theme.palette.text.primary, // agora pega do tema
        transition: "background-color 9999s ease-in-out 0s",
      },
    }),
    notchedOutline: ({ theme }) => ({
      borderColor: varAlpha(theme.palette.grey["500Channel"], 0.2),
      transition,
    }),
  },
};


const MuiPaper: Components<Theme>["MuiPaper"] = {
  defaultProps: { elevation: 0 },
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundImage: "none",
      backgroundColor: theme.palette.background.paper,
      transition,
    }),
    outlined: ({ theme }) => ({
      borderColor: varAlpha(theme.palette.grey["500Channel"], 0.16),
      transition,
    }),
  },
};

const MuiTableCell: Components<Theme>["MuiTableCell"] = {
  styleOverrides: {
    head: ({ theme }) => ({
      fontSize: theme.typography.pxToRem(14),
      color: theme.palette.text.secondary,
      fontWeight: theme.typography.fontWeightSemiBold,
      backgroundColor: theme.palette.background.neutral,
      transition,
    }),
  },
};

const floatingSurface = (theme: Theme, shadow?: string) => ({
  backgroundColor:
    theme.palette.mode === "dark" ? theme.palette.grey[800] : "#FFFFFF",
  border: `1px solid ${varAlpha(
    theme.palette.grey["500Channel"],
    theme.palette.mode === "dark" ? 0.36 : 0.22
  )}`,
  boxShadow: shadow ?? theme.customShadows.dropdown,
  transition,
});

const MuiDialog: Components<Theme>["MuiDialog"] = {
  styleOverrides: {
    paper: ({ theme }) => ({
      ...floatingSurface(theme, theme.customShadows.dialog),
      borderRadius: Number(theme.shape.borderRadius) * 2,
    }),
  },
};

const MuiPopover: Components<Theme>["MuiPopover"] = {
  styleOverrides: {
    paper: ({ theme }) => ({
      ...floatingSurface(theme, theme.customShadows.dropdown),
      borderRadius: Number(theme.shape.borderRadius) * 1.5,
      marginTop: theme.spacing(0.5),
    }),
  },
};

const MuiMenu: Components<Theme>["MuiMenu"] = {
  styleOverrides: {
    paper: ({ theme }) => ({
      ...floatingSurface(theme, theme.customShadows.dropdown),
      borderRadius: Number(theme.shape.borderRadius) * 1.25,
      marginTop: theme.spacing(0.5),
    }),
    list: ({ theme }) => ({
      padding: theme.spacing(0.75),
    }),
  },
};

const MuiAutocomplete: Components<Theme>["MuiAutocomplete"] = {
  styleOverrides: {
    paper: ({ theme }) => ({
      ...floatingSurface(theme, theme.customShadows.dropdown),
      borderRadius: Number(theme.shape.borderRadius) * 1.25,
      marginTop: theme.spacing(0.5),
    }),
  },
};

const MuiMenuItem: Components<Theme>["MuiMenuItem"] = {
  styleOverrides: {
    root: ({ theme }) => ({
      ...theme.typography.body2,
      borderRadius: Number(theme.shape.borderRadius) * 0.75,
      transition,
      "&.Mui-selected": {
        backgroundColor: varAlpha(theme.palette.primary.mainChannel, 0.16),
        "&:hover": {
          backgroundColor: varAlpha(theme.palette.primary.mainChannel, 0.24),
        },
      },
    }),
  },
};

const MuiLink: Components<Theme>["MuiLink"] = {
  defaultProps: { underline: "hover" },
  styleOverrides: {
    root: { transition },
  },
};

const MuiFormControlLabel: Components<Theme>["MuiFormControlLabel"] = {
  styleOverrides: {
    label: ({ theme }) => ({
      ...theme.typography.body2,
      transition,
    }),
  },
};

const MuiCheckbox: Components<Theme>["MuiCheckbox"] = {
  defaultProps: {
    size: "small",
    icon: (
      <SvgIcon>
        <path d="M17.9 2.318A5 5 0 0 1 22.895 7.1l.005.217v10a5 5 0 0 1-4.783 4.995l-.217.005h-10a5 5 0 0 1-4.995-4.783l-.005-.217v-10a5 5 0 0 1 4.783-4.996l.217-.004h10Zm-.5 1.5h-9a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4v-9a4 4 0 0 0-4-4Z" />
      </SvgIcon>
    ),
    checkedIcon: (
      <SvgIcon>
        <path d="M17 2a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm-1.625 7.255-4.13 4.13-1.75-1.75a.881.881 0 0 0-1.24 0c-.34.34-.34.89 0 1.24l2.38 2.37c.17.17.39.25.61.25.23 0 .45-.08.62-.25l4.75-4.75c.34-.34.34-.89 0-1.24a.881.881 0 0 0-1.24 0Z" />
      </SvgIcon>
    ),
    indeterminateIcon: (
      <SvgIcon>
        <path d="M17,2 C19.7614,2 22,4.23858 22,7 L22,7 L22,17 C22,19.7614 19.7614,22 17,22 L17,22 L7,22 C4.23858,22 2,19.7614 2,17 L2,17 L2,7 C2,4.23858 4.23858,2 7,2 L7,2 Z M15,11 L9,11 C8.44772,11 8,11.4477 8,12 C8,12.5523 8.44772,13 9,13 L15,13 C15.5523,13 16,12.5523 16,12 C16,11.4477 15.5523,11 15,11 Z" />
      </SvgIcon>
    ),
  },
};

const MuiRadio: Components<Theme>["MuiRadio"] = {
  defaultProps: {
    size: "small",
    icon: (
      <SvgIcon>
        <path
          d="M12 2C13.9778 2 15.9112 2.58649 17.5557 3.6853C19.2002 4.78412 20.4819 6.3459 21.2388 8.17317C21.9957 10.0004 22.1937 12.0111 21.8079 13.9509C21.422 15.8907 20.4696 17.6725 19.0711 19.0711C17.6725 20.4696 15.8907 21.422 13.9509 21.8079C12.0111 22.1937 10.0004 21.9957 8.17317 21.2388C6.3459 20.4819 4.78412 19.2002 3.6853 17.5557C2.58649 15.9112 2 13.9778 2 12C2 6.477 6.477 2 12 2ZM12 3.5C9.74566 3.5 7.58365 4.39553 5.98959 5.98959C4.39553 7.58365 3.5 9.74566 3.5 12C3.5 14.2543 4.39553 16.4163 5.98959 18.0104C7.58365 19.6045 9.74566 20.5 12 20.5C14.2543 20.5 16.4163 19.6045 18.0104 18.0104C19.6045 16.4163 20.5 14.2543 20.5 12C20.5 9.74566 19.6045 7.58365 18.0104 5.98959C16.4163 4.39553 14.2543 3.5 12 3.5Z"
          fill="currentColor"
        />
      </SvgIcon>
    ),
    checkedIcon: (
      <SvgIcon>
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM12 8C10.9391 8 9.92172 8.42143 9.17157 9.17157C8.42143 9.92172 8 10.9391 8 12C8 13.0609 8.42143 14.0783 9.17157 14.8284C9.92172 15.5786 10.9391 16 12 16C13.0609 16 14.0783 15.5786 14.8284 14.8284C15.5786 14.0783 16 13.0609 16 12C16 10.9391 15.5786 9.92172 14.8284 9.17157C14.0783 8.42143 13.0609 8 12 8Z"
          fill="currentColor"
        />
      </SvgIcon>
    ),
  },
};

const MuiAppBar: Components<Theme>["MuiAppBar"] = {
  styleOverrides: {
    root: ({ theme }) => ({
      backgroundColor: theme.palette.background.paper,
      color: theme.palette.text.primary,
      boxShadow: theme.customShadows.card,
      transition,
    }),
  },
};

const MuiToolbar: Components<Theme>["MuiToolbar"] = {
  styleOverrides: {
    root: {
      transition,
    },
  },
};
const MuiContainer: Components<Theme>["MuiContainer"] = {
  styleOverrides: {
    root: {
      transition,
    },
  },
};

// ----------------------------------------------------------------------

export const components: Components<Theme> = {
  MuiCssBaseline,
  MuiCard,
  MuiLink: { defaultProps: { underline: "hover" } },
  MuiPaper,
  MuiRadio,
  MuiButton,
  MuiBackdrop,
  MuiDialog,
  MuiPopover,
  MuiMenu,
  MuiMenuItem,
  MuiAutocomplete,
  MuiCheckbox,
  MuiTableCell,
  MuiCardHeader,
  MuiOutlinedInput,
  MuiFormControlLabel,
  MuiAppBar,
  MuiToolbar,
  MuiContainer,
};
