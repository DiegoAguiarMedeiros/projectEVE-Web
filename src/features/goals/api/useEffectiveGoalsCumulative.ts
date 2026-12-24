import { useGoalsCumulativeAmount } from "src/features/goals/api/useGoalsCumulativeAmount";
import { listEnvelopes } from "src/features/envelopes/api/EnvelopesService";
import { getTotalProcessedIncomes } from "src/features/incomes/api/ProcessedIncomesService";
import { useQuery } from "@tanstack/react-query";

function useMonthlyGoalsContribution(selectedYear: number, selectedMonth: number): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const { data: envelopes } = useQuery({
    queryKey: ["envelopes"],
    queryFn: () => listEnvelopes().then(res => res.data),
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (prev) => prev,
  });

  const { data: currentProcessedIncome } = useQuery({
    queryKey: ["processed-incomes-total", currentYear, currentMonth],
    queryFn: () => getTotalProcessedIncomes(currentYear, currentMonth).then(res => res.data),
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (prev) => prev,
  });

  const { data: selectedProcessedIncome } = useQuery({
    queryKey: ["processed-incomes-total", selectedYear, selectedMonth],
    queryFn: () => getTotalProcessedIncomes(selectedYear, selectedMonth).then(res => res.data),
    staleTime: 5000,
    gcTime: 60000,
    placeholderData: (prev) => prev,
  });

  const goalsEnvelope = envelopes?.find((e) => e.name === "goals");
  if (goalsEnvelope?.allocationType === "fixed" && (goalsEnvelope.fixedAmount ?? 0) > 0) {
    return Number(goalsEnvelope.fixedAmount);
  }

  const goalsPercentage = goalsEnvelope?.percentage ?? 0;
  const monthlyIncome =
    (currentProcessedIncome?.total ?? 0) > 0
      ? (currentProcessedIncome?.total ?? 0)
      : (selectedProcessedIncome?.total ?? 0);

  return monthlyIncome * (goalsPercentage / 100);
}

export function useEffectiveGoalsCumulative(year: number, month: number): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const { data: cumulativeTotal = 0 } = useGoalsCumulativeAmount(year, month);
  const { data: currentCumulativeTotal = 0 } = useGoalsCumulativeAmount(currentYear, currentMonth);
  const monthlyContribution = useMonthlyGoalsContribution(year, month);

  const offsetFromNow =
    (year - currentYear) * 12 + (month - currentMonth);

  if (offsetFromNow > 0) {
    return Math.max(
      cumulativeTotal,
      currentCumulativeTotal + offsetFromNow * monthlyContribution
    );
  }

  return cumulativeTotal;
}
