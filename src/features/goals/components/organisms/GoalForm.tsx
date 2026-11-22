import { Box, Button, Divider, Grid, Paper, Stack, TextField, Typography, useTheme } from "@mui/material";
import { CurrencyInput } from "src/shared/ui/molecules/CurrencyInput";
import { useCallback, useEffect, useState } from "react";
import TransitionsModal from "src/shared/ui/organisms/transitionsModal/transitionsModal";
import { AntSwitch } from "src/features/goals/components/atoms/AntSwitch";
import { useCreateGoals } from "src/features/goals/api/useCreateGoals";
import { useUpdateGoals } from "src/features/goals/api/useUpdateGoals";
import { Goals, GoalsPost } from "src/types/Goals";
import { IncomeStore } from "src/store/useIncomeStore";
import { Envelopes } from "src/types/Envelopes";
import { useTranslation } from "react-i18next";


type GoalsFormProps = {
    buttonIcon?: React.ReactNode;
    buttonLabel: string;
    data?: Goals;
    envelope?: Envelopes;
    externalOpen?: boolean;
    onExternalClose?: () => void;
}

export function GoalsForm({ buttonLabel, buttonIcon, data, envelope, externalOpen, onExternalClose }: GoalsFormProps) {
    const { t } = useTranslation();
    const theme = useTheme();

    const { income } = IncomeStore()

    const [monthYear, setMonthYear] = useState(data?.monthYear ?? true);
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

    const [description, setDescription] = useState(data ? data.description : "");
    const [amount, setAmount] = useState(data ? String(data.amount) : "");
    const [amountTotal, setAmountTotal] = useState(data ? String(data.amountTotal) : "");
    const [percentage, setPercentage] = useState(data ? String(data.percentage) : "");
    const [deadline, setDeadline] = useState(data ? String(data.deadline) : "");

    const [save, setSave] = useState(0);
    const [savePercentagem, setSavePercentagem] = useState(data ? Number(data.percentage) || 0 : 0);
    const [salaryIdeal, setSalaryIdeal] = useState(0);

    const [errorDescription, setErrorDescription] = useState<string | null>(null);
    const [errorAmount, setErrorAmount] = useState<string | null>(null);
    const [errorAmountTotal, setErrorAmountTotal] = useState<string | null>(null);
    const [errorDeadline, setErrorDeadline] = useState<string | null>(null);
    const [errorPercentage, setErrorPercentage] = useState<string | null>(null);

    const computeGoalMetrics = useCallback((deadlineDate: string, monthOrYear: boolean, total: string, inicial: string) => {
        const months = monthOrYear ? Number(deadlineDate) : Number(deadlineDate) * 12;
        const realTotal = Number(total) - Number(inicial);
        const envPercentage = envelope?.percentage ?? 0;
        const envelopeBudget = (income * envPercentage) / 100;

        if (months > 0) {
            const monthlySave = realTotal / months;
            const pct = envelopeBudget > 0 ? (monthlySave / envelopeBudget) * 100 : 0;
            const ideal = envPercentage > 0 ? (monthlySave * 100) / envPercentage : 0;
            return { save: monthlySave, savePercentagem: pct, salaryIdeal: ideal };
        }
        return { save: 0, savePercentagem: 0, salaryIdeal: 0 };
    }, [envelope, income]);

    const calculatePercentage = useCallback((deadlineDate: string, monthOrYear: boolean, total: string, inicial: string): void => {
        const metrics = computeGoalMetrics(deadlineDate, monthOrYear, total, inicial);
        setSave(metrics.save);
        setSavePercentagem(metrics.savePercentagem);
        setSalaryIdeal(metrics.salaryIdeal);
    }, [computeGoalMetrics]);

    useEffect(() => {
        if (open) {
            const nextDescription = data ? data.description : "";
            const nextAmount = data ? String(data.amount) : "";
            const nextAmountTotal = data ? String(data.amountTotal) : "";
            const nextPercentage = data ? String(data.percentage) : "";
            const nextDeadline = data ? String(data.deadline) : "";
            const nextMonthYear = data?.monthYear ?? true;

            setDescription(nextDescription);
            setAmount(nextAmount);
            setAmountTotal(nextAmountTotal);
            setPercentage(nextPercentage);
            setDeadline(nextDeadline);
            setMonthYear(nextMonthYear);
            setErrorDescription(null);
            setErrorAmount(null);
            setErrorAmountTotal(null);
            setErrorDeadline(null);
            setErrorPercentage(null);
            setError(null);

            if (data) {
                const metrics = computeGoalMetrics(nextDeadline, nextMonthYear, nextAmountTotal, nextAmount);
                setSave(metrics.save);
                setSavePercentagem(metrics.savePercentagem || Number(data.percentage) || 0);
                setSalaryIdeal(metrics.salaryIdeal);
            } else {
                setSave(0);
                setSavePercentagem(0);
                setSalaryIdeal(0);
            }
        }
    }, [open, data, computeGoalMetrics]);

    const clearForm = () => {
        setDescription("")
        setAmount("")
        setAmountTotal("")
        setPercentage("")
        setDeadline("")
        setMonthYear(true)
        setErrorDescription(null)
        setErrorAmount(null)
        setErrorAmountTotal(null)
        setErrorDeadline(null)
        setErrorPercentage(null)
        setError(null)
    };


    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const createMutation = useCreateGoals();

    const updateMutation = useUpdateGoals();

    const submitAction = async (goals: GoalsPost) => {
        setIsPending(true);
        setError(null);

        try {
            if (data) {
                await updateMutation.mutateAsync({
                    id: data.id,
                    description: goals.description,
                    amount: goals.amount,
                    amountTotal: goals.amountTotal,
                    percentage: goals.percentage,
                    deadline: goals.deadline,
                    monthYear: goals.monthYear,
                });
            } else {
                await createMutation.mutateAsync({
                    description: goals.description,
                    amount: goals.amount,
                    amountTotal: goals.amountTotal,
                    percentage: goals.percentage,
                    deadline: goals.deadline,
                    monthYear: goals.monthYear,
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

    const handleSubmit = async () => {
        const isValid = [
            validateDescription(),
            validateAmount(),
            validateAmountTotal(),
            validateDeadline(),
        ].every(Boolean);

        if (isValid) {
            const metrics = computeGoalMetrics(deadline, monthYear, amountTotal, amount);
            setSave(metrics.save);
            setSavePercentagem(metrics.savePercentagem);
            setSalaryIdeal(metrics.salaryIdeal);
            await submitAction({
                description,
                amount,
                amountTotal,
                percentage: metrics.savePercentagem.toFixed(),
                deadline: Number(deadline),
                monthYear
            });
        }
    };

    const validateDescription = useCallback(() => {
        if (!description.trim()) {
            setErrorDescription(t('settings.goals.validation.description_required'));
            return false;
        }
        setErrorDescription(null);
        return true;
    }, [description, t]);

    const validateAmount = useCallback(() => {
        if (!amount.trim()) {
            setErrorAmount(t('settings.goals.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(amount))) {
            setErrorAmount(t('settings.goals.validation.amount_numeric'));
            return false;
        }
        setErrorAmount(null);
        calculatePercentage(deadline, monthYear, amountTotal, amount);
        return true;
    }, [deadline, amountTotal, monthYear, amount, calculatePercentage, t]);


    const validateAmountTotal = useCallback(() => {
        if (!amountTotal.trim()) {
            setErrorAmountTotal(t('settings.goals.validation.amount_required'));
            return false;
        }

        if (Number.isNaN(Number(amountTotal))) {
            setErrorAmountTotal(t('settings.goals.validation.amount_total_numeric'));
            return false;
        }
        setErrorAmountTotal(null);
        calculatePercentage(deadline, monthYear, amountTotal, amount);
        return true;
    }, [deadline, amountTotal, monthYear, amount, calculatePercentage, t]);

    const validateDeadline = useCallback(() => {
        if (!deadline.trim()) {
            setErrorDeadline(t('settings.goals.validation.deadline_required'));
            return false;
        }

        if (Number.isNaN(Number(deadline))) {
            setErrorDeadline(t('settings.goals.validation.deadline_numeric'));
            return false;
        }
        setErrorDeadline(null);
        calculatePercentage(deadline, monthYear, amountTotal, amount);
        return true;
    }, [deadline, amountTotal, monthYear, amount, calculatePercentage, t]);

    const getMonthYearLabel = useCallback((): string | null => {

        if (monthYear && Number(deadline) === 1) { return t('settings.goals.time.month') }
        if (monthYear && Number(deadline) > 1) { return t('settings.goals.time.months') }
        if (!monthYear && Number(deadline) === 1) { return t('settings.goals.time.year') }
        if (!monthYear && Number(deadline) > 1) { return t('settings.goals.time.years') }
        return null
    }, [monthYear, deadline, t]);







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
                sx={{ width: "100%", my: 2 }}
            >
                {error && <Typography color="error">{error.message}</Typography>}

                <Typography variant="h5" noWrap>
                    {t('settings.goals.title')}
                </Typography>

                <Grid container spacing={2} sx={{ width: "100%" }}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            name="description"
                            label={t('settings.goals.description')}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            onBlur={validateDescription}
                            error={!!errorDescription}
                            helperText={errorDescription ?? ""}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <CurrencyInput
                            fullWidth
                            name="amountTotal"
                            label={t('settings.goals.amount_total')}
                            value={amountTotal}
                            onChange={setAmountTotal}
                            onBlur={validateAmountTotal}
                            error={!!errorAmountTotal}
                            helperText={errorAmountTotal ?? ""}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <CurrencyInput
                            fullWidth
                            name="amount"
                            label={t('settings.goals.amount_current')}
                            value={amount}
                            onChange={setAmount}
                            onBlur={validateAmount}
                            error={!!errorAmount}
                            helperText={errorAmount ?? ""}
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            type="number"
                            name="deadline"
                            label={t('settings.goals.deadline')}
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            onBlur={validateDeadline}
                            error={!!errorDeadline}
                            helperText={errorDeadline ?? ""}
                            slotProps={{
                                input: {
                                    inputMode: "numeric",
                                    endAdornment: deadline ? (
                                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                                            <AntSwitch
                                                checked={!monthYear}
                                                inputProps={{ "aria-label": "ant design" }}
                                                onChange={() => { setMonthYear(!monthYear); calculatePercentage(deadline, !monthYear, amountTotal, amount); }}
                                            />
                                            <Typography noWrap>{getMonthYearLabel()}</Typography>
                                        </Stack>
                                    ) : null,
                                },
                            }}
                        />
                    </Grid>
                </Grid>

                <Divider sx={{ width: "100%", my: 1 }} />

                <Typography variant="subtitle1">
                    {t('settings.goals.recommendation.title')}
                </Typography>

                {salaryIdeal > income && (
                    <Typography variant="body2" color="error" sx={{ textAlign: "center" }}>
                        {t('settings.goals.recommendation.unfeasible', { income })}
                    </Typography>
                )}

                <Grid container spacing={1.5} sx={{ width: "100%" }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                        <Paper
                            elevation={2}
                            sx={{
                                p: 2,
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                textAlign: "center",
                                color: theme.palette.getContrastText(theme.palette.primary.main),
                                bgcolor: 'primary.main',
                                borderRadius: 2,
                            }}
                        >
                            <Typography variant="body2">{t('settings.goals.recommendation.monthly_save', { amount: save.toFixed(2) })}</Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4 }}>
                        <Paper
                            elevation={2}
                            sx={{
                                p: 2,
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                textAlign: "center",
                                bgcolor: 'background.paper',
                                borderRadius: 2,
                            }}
                        >
                            <Typography variant="body2">{t('settings.goals.recommendation.envelope_percentage', { percentage: savePercentagem.toFixed(2) })}</Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4 }}>
                        <Paper
                            elevation={2}
                            sx={{
                                p: 2,
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                textAlign: "center",
                                bgcolor: 'background.paper',
                                borderRadius: 2,
                            }}
                        >
                            <Typography variant="body2">{t('settings.goals.recommendation.ideal_income', { amount: salaryIdeal.toFixed(2) })}</Typography>
                        </Paper>
                    </Grid>
                </Grid>
            </Box>
        </TransitionsModal >
    );
}

export { GoalsForm as GoalForm };
