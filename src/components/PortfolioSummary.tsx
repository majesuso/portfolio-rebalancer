import type { PortfolioPositionForm } from "../types";
import { formatCurrency } from "../utils/formatCurrency";

interface PortfolioSummaryProps {
  portfolioTotalValue: number | null;
  positions: PortfolioPositionForm[];
}

const PortfolioSummary = ({
  portfolioTotalValue,
  positions,
}: PortfolioSummaryProps) => {
  const totalAllocation = positions.reduce(
    (total, position) => total + position.targetPercentage,
    0,
  );

  const arePercentagesValid = positions.every(
    ({ targetPercentage }) =>
      Number.isFinite(targetPercentage) &&
      targetPercentage >= 0 &&
      targetPercentage <= 100,
  );

  const isAllocationValid =
    arePercentagesValid && Math.abs(totalAllocation / 100 - 1) < 1e-9;

  return (
    <section className="rounded-2xl bg-[#172D29] p-6 text-white sm:p-8">
      <p className="text-sm font-medium text-emerald-100/70">
        Valor total de la cartera
      </p>

      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <h2 className="text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl">
          {portfolioTotalValue !== null
            ? formatCurrency(portfolioTotalValue)
            : "—"}
        </h2>
        <span className="text-sm text-emerald-100/70">USD</span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-6 border-t border-white/15 pt-5">
        <div>
          <p className="text-sm text-emerald-100/70">Activos</p>

          <p className="mt-1 text-xl font-medium">
            {positions.length} activos
          </p>
        </div>

        <div>
          <p className="text-sm text-emerald-100/70">Asignación de objetivos</p>

          <p className="mt-1 text-xl font-medium">
            {isAllocationValid ? `${totalAllocation}%` : "—"}
          </p>
        </div>
      </div>
    </section>
  );
};

export default PortfolioSummary;
