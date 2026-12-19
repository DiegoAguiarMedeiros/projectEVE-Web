import { Box, Button, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, Typography } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { useCreateCreditCards } from "src/features/settings/api/useCreateCreditCards";
import { useUpdateCreditCards } from "src/features/settings/api/useUpdateCreditCards";
import { allCardTypes, allFlags, CardType, CreditCards, CreditCardsPost, Flags } from "src/types/CreditCards";
import { useTranslation } from "react-i18next";


type CreditCardFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: CreditCards;
    externalOpen?: boolean;
    onExternalClose?: () => void;
}

export function CreditCardForm({ buttonLabel, buttonIcon, data, externalOpen, onExternalClose }: CreditCardFormProps) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => {
        clearForm();
        setOpen(false);
        onExternalClose?.();
    };

    useEffect(() => {
        if (externalOpen) setOpen(true);
    }, [externalOpen]);

    const [name, setName] = useState(data ? data.name : "");
    const [flag, setFlag] = useState<Flags>(data ? data.flag : "Visa");
    const [type, setType] = useState<CardType>(data?.type ?? "Credit");
    const [closingDay, setClosingDay] = useState<string>(data?.closingDay ? String(data.closingDay) : "");
    const [dueDay, setDueDay] = useState<string>(data?.dueDay ? String(data.dueDay) : "");
    const [color, setColor] = useState<string>(data?.color || "#1A4D8F");
    const [errorName, setErrorName] = useState<string | null>(null);
    const [erroFlag, setErroFlag] = useState<string | null>(null);
    const [errorClosingDay, setErrorClosingDay] = useState<string | null>(null);
    const [errorDueDay, setErrorDueDay] = useState<string | null>(null);

    const supportsCredit = type === "Credit" || type === "Both";

    useEffect(() => {
        if (open) {
            setName(data ? data.name : "");
            setFlag(data ? data.flag : "Visa");
            setType(data?.type ?? "Credit");
            setClosingDay(data?.closingDay ? String(data.closingDay) : "");
            setDueDay(data?.dueDay ? String(data.dueDay) : "");
            setColor(data?.color || "#1A4D8F");
            setErrorName(null);
            setErroFlag(null);
            setErrorClosingDay(null);
            setErrorDueDay(null);
            setError(null);
        }
    }, [open, data]);

    const clearForm = () => {
        setName("");
        setFlag("Visa");
        setType("Credit");
        setClosingDay("");
        setDueDay("");
        setColor("#1A4D8F");
        setErrorName(null);
        setErroFlag(null);
        setErrorClosingDay(null);
        setErrorDueDay(null);
        setError(null);
    };



    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateCreditCards();

    const updateMutation = useUpdateCreditCards();

    const submitAction = async (creditCards: CreditCardsPost) => {
        setIsPending(true);
        setError(null);

        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    name: creditCards.name,
                    flag: creditCards.flag,
                    type: creditCards.type,
                    closingDay: creditCards.closingDay,
                    dueDay: creditCards.dueDay,
                    color: creditCards.color,
                    active: data.active!,
                    userId: data.userId!,
                });
            } else {
                await createMutation.mutateAsync({
                    name: creditCards.name,
                    flag: creditCards.flag,
                    type: creditCards.type,
                    closingDay: creditCards.closingDay,
                    dueDay: creditCards.dueDay,
                    color: creditCards.color,
                });
            }

            clearForm();
            handleClose();
        } catch (err: any) {
            setError(err);
        } finally {
            setIsPending(false);
        }
    };

    const validateDay = useCallback(
        (raw: string, setErr: (msg: string | null) => void) => {
            if (!raw.trim()) {
                setErr(null);
                return true;
            }
            const num = Number(raw);
            if (!Number.isInteger(num) || num < 1 || num > 31) {
                setErr(t("settings.credit_card.validation.day_range"));
                return false;
            }
            setErr(null);
            return true;
        },
        [t]
    );

    const handleSubmit = async () => {
        const isNameValid = validateName();
        const isFlagValid = validateFlag();
        const isClosingValid = !supportsCredit || validateDay(closingDay, setErrorClosingDay);
        const isDueValid = !supportsCredit || validateDay(dueDay, setErrorDueDay);
        if (isNameValid && isFlagValid && isClosingValid && isDueValid) {
            await submitAction({
                name,
                flag,
                type,
                closingDay: supportsCredit && closingDay.trim() ? Number(closingDay) : null,
                dueDay: supportsCredit && dueDay.trim() ? Number(dueDay) : null,
                color,
            });
        }
    };

    const validateName = useCallback(() => {
        if (!name.trim()) {
            setErrorName(t('settings.credit_card.validation.name_required'));
            return false;
        }
        setErrorName(null);
        return true;
    }, [name, t]);

    const validateFlag = useCallback(() => {
        if (!flag) {
            setErrorName(t('settings.credit_card.validation.flag_required'));
            return false;
        }
        setErroFlag(null);
        return true;
    }, [flag, t]);


    const handleSelectChange = (event: SelectChangeEvent<Flags>) => {
        setFlag(event.target.value as Flags);
    };

    return (

        <TransitionsModal
            open={open}
            handleClose={handleClose}
            handleOpen={handleOpen}
            openButton={externalOpen !== undefined
                ? <></>
                : !buttonIcon
                ?
                <Button variant="contained" color="primary" onClick={handleOpen}  >{buttonLabel}</Button>
                :
                <Button
                    style={{ display: "flex", gap: "16px", background: "none", border: "none", cursor: "pointer", margin: 0, padding: 0 }}
                    onClick={handleOpen}
                >
                    {buttonIcon}{buttonLabel === 'common.add' ? t('common.add') : buttonLabel === 'common.edit' ? t('common.edit') : buttonLabel}
                </Button>
            }

            okButton={<Button type="submit" variant="contained" color="primary" onClick={handleSubmit} disabled={isPending} loading={isPending}>{data ? t('common.save') : t('common.add')}</Button>
            }>
            <Box
                gap={1.5}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifySelf="center"
                sx={{ width: "100%" }}
            >
                <Typography variant="h3" noWrap>
                    {t('settings.credit_card.title')}
                </Typography>
                {error && <p>{error.message}</p>}
                <TextField
                    fullWidth
                    name="name"
                    label={t('settings.credit_card.name')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={validateName}
                    error={!!errorName}
                    helperText={errorName ?? ""}
                />
                <Stack direction="row" spacing={1.5} sx={{ width: "100%" }}>
                    <FormControl fullWidth>
                        <InputLabel id="card-flag-select-label">{t('settings.credit_card.flag')}</InputLabel>
                        <Select
                            labelId="card-flag-select-label"
                            id="card-flag-select"
                            label={t('settings.credit_card.flag')}
                            name="flag"
                            value={flag}
                            onChange={handleSelectChange}
                        >
                            {allFlags.map((f) => (
                                <MenuItem key={f} value={f}>{f}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth>
                        <InputLabel id="card-type-select-label">{t('settings.credit_card.type')}</InputLabel>
                        <Select
                            labelId="card-type-select-label"
                            id="card-type-select"
                            label={t('settings.credit_card.type')}
                            name="type"
                            value={type}
                            onChange={(e) => setType(e.target.value as CardType)}
                        >
                            {allCardTypes.map((cardType) => (
                                <MenuItem key={cardType} value={cardType}>
                                    {t(`settings.credit_card.types.${cardType}`)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Stack>
                {supportsCredit && (
                    <Stack direction="row" spacing={1.5} sx={{ width: "100%" }}>
                        <TextField
                            fullWidth
                            type="number"
                            name="closingDay"
                            label={t('settings.credit_card.closing_day')}
                            value={closingDay}
                            onChange={(e) => setClosingDay(e.target.value)}
                            onBlur={() => validateDay(closingDay, setErrorClosingDay)}
                            inputProps={{ min: 1, max: 31 }}
                            error={!!errorClosingDay}
                            helperText={errorClosingDay ?? ""}
                        />
                        <TextField
                            fullWidth
                            type="number"
                            name="dueDay"
                            label={t('settings.credit_card.due_day')}
                            value={dueDay}
                            onChange={(e) => setDueDay(e.target.value)}
                            onBlur={() => validateDay(dueDay, setErrorDueDay)}
                            inputProps={{ min: 1, max: 31 }}
                            error={!!errorDueDay}
                            helperText={errorDueDay ?? ""}
                        />
                    </Stack>
                )}
                <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 1, mt: 0.5 }}>
                    <Typography variant="subtitle2">{t('settings.envelope.color')}</Typography>
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        style={{
                            width: "60px",
                            height: "40px",
                            border: "2px solid #ccc",
                            borderRadius: "8px",
                            cursor: "pointer",
                        }}
                    />
                </Box>
            </Box >
        </TransitionsModal>
    );
}
