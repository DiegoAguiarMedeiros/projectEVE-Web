import Tooltip from "@mui/material/Tooltip";
import { useTranslation } from "react-i18next";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import { ToggleButtonGroup, ToggleButton, Box } from "@mui/material";

import { Iconify } from "src/shared/ui/atoms/iconify";

// ----------------------------------------------------------------------

type TableToolbarProps = {
  numSelected: number;
  form?: React.ReactElement;
  typeFilter?: string;
  onTypeFilterChange?: (type: string) => void;
  onDeleteSelected?: () => void;
};


export function TableToolbar({ numSelected, form, typeFilter, onTypeFilterChange, onDeleteSelected }: TableToolbarProps) {
  const { t } = useTranslation();

  return (
    <Toolbar
      sx={{
        height: 96,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        p: (theme) => theme.spacing(0, 1, 0, 3),
        ...(numSelected > 0 && {
          color: "primary.main",
          bgcolor: "action.selected",
        }),
      }}
    >
      {numSelected > 0 ? (
        <Typography component="div" variant="subtitle1">
          {numSelected} Selecionados
        </Typography>
      ) : (
        <Box>
          {typeFilter !== undefined && onTypeFilterChange && (
            <ToggleButtonGroup
              value={typeFilter}
              exclusive
              onChange={(e, newValue) => {
                if (newValue !== null) {
                  onTypeFilterChange(newValue);
                }
              }}
              size="small"
              aria-label="tipo de transação"
            >
              <ToggleButton value="both" aria-label={t('table_toolbar.all')}>
                {t('table_toolbar.all')}
              </ToggleButton>
              <ToggleButton value="Debit" aria-label={t('table_toolbar.debit')}>
                {t('table_toolbar.debit')}
              </ToggleButton>
              <ToggleButton value="Credit" aria-label={t('table_toolbar.credit')}>
                {t('table_toolbar.credit')}
              </ToggleButton>
            </ToggleButtonGroup>
          )}
        </Box>
      )}

      {numSelected > 0 ? (
        <Tooltip title={t('common.delete')}>
          <IconButton color="error" onClick={onDeleteSelected}>
            <Iconify icon="solar:trash-bin-trash-bold" />
          </IconButton>
        </Tooltip>
      ) : (
        form
      )}
    </Toolbar>
  );
}
