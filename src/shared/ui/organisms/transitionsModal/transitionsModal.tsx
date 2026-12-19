import * as React from "react";
import { useEffect } from "react";
import Backdrop from "@mui/material/Backdrop";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Fade from "@mui/material/Fade";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Card } from "@mui/material";
import { varAlpha } from "src/theme/styles";

const style = (theme: any) => ({
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  maxWidth: "800px",
  width: "95%",
  bgcolor: theme.palette.mode === "dark" ? theme.palette.grey[800] : "#FFFFFF",
  border: `1px solid ${varAlpha(
    theme.palette.grey["500Channel"],
    theme.palette.mode === "dark" ? 0.36 : 0.22
  )}`,
  borderRadius: 2,
  boxShadow: theme.customShadows?.dialog ?? 24,
  p: 4,
});


type TransitionsModalProps = {
  openButton?: React.ReactNode;
  okButton: React.ReactNode;
  open: boolean;
  handleOpen: VoidFunction;
  handleClose: VoidFunction;
  width?: number;
}

export default function TransitionsModal({ openButton, okButton, children, open, handleOpen, handleClose, width }: React.PropsWithChildren<TransitionsModalProps>) {

  useEffect(() => {
    if (open && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [open]);

  return (
    <>
      {openButton}

      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={handleClose}
        closeAfterTransition
        slots={{ backdrop: Backdrop }}
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <Fade in={open} >
          <Card sx={style}>
            {children as React.ReactElement}
            <Box
              display="flex"
              alignSelf="flex-end"
              justifyContent="space-between"
              gap={2}
              sx={{ width: "100%", mt: 3 }}
            >
              <Button variant="outlined" color="inherit" onClick={handleClose}>Fechar</Button>

              {okButton}
            </Box>
          </Card>
        </Fade>

      </Modal>
    </>
  );
}
