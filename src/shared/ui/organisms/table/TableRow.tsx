import React, { useState, useCallback } from "react";

import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import TableRow from "@mui/material/TableRow";
import Checkbox from "@mui/material/Checkbox";
import TableCell from "@mui/material/TableCell";
import IconButton from "@mui/material/IconButton";
import { Iconify } from "src/shared/ui/atoms/iconify";
import { useTranslation } from "react-i18next";
// ----------------------------------------------------------------------

interface FormExternalControlProps {
  externalOpen?: boolean;
  onExternalClose?: () => void;
}

type IncomesTableRowProps = {
  selected: boolean;
  onSelectRow: () => void;
  form: React.ReactElement<FormExternalControlProps>;
  handleDelete: VoidFunction;
  rowKeys: string[] | React.ReactNode[];
  compact?: boolean;
  extraMenuItems?: (closePopover: () => void) => React.ReactNode;
  extraActions?: React.ReactNode;
  readOnly?: boolean;
};

export function CustomTableRow({
  selected,
  onSelectRow,
  form,
  handleDelete,
  rowKeys,
  compact = false,
  extraActions,
  readOnly = false,
}: IncomesTableRowProps) {
  const { t } = useTranslation();

  const [formOpen, setFormOpen] = useState(false);

  const handleOpenForm = useCallback(() => {
    setFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setFormOpen(false);
  }, []);

  const controlledForm = formOpen
    ? React.cloneElement(form, {
        externalOpen: formOpen,
        onExternalClose: handleCloseForm,
      })
    : null;

  return (
    <>
      {formOpen && controlledForm}

      <TableRow
        hover
        tabIndex={-1}
        role="checkbox"
        selected={selected}
        onClick={!readOnly ? handleOpenForm : undefined}
        sx={{ cursor: readOnly ? "default" : "pointer" }}
      >
        <TableCell
          padding="checkbox"
          sx={compact ? { py: 0.5 } : undefined}
          onClick={(e) => e.stopPropagation()}
        >
          {!readOnly && (
            <Checkbox disableRipple checked={selected} onChange={onSelectRow} />
          )}
        </TableCell>

        {rowKeys.map((key, index) => (
          <TableCell key={index} sx={compact ? { py: 0.5 } : undefined}>
            {key}
          </TableCell>
        ))}

        <TableCell
          align="right"
          sx={compact ? { py: 0.5 } : undefined}
          onClick={(e) => e.stopPropagation()}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
            }}
          >
            {extraActions}
            {!readOnly && (
              <Tooltip title={t("common.delete")}>
                <IconButton
                  size={compact ? "small" : "medium"}
                  color="error"
                  onClick={handleDelete}
                >
                  <Iconify icon="solar:trash-bin-trash-bold" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </TableCell>
      </TableRow>
    </>
  );
}
