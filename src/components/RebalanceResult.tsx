import type { RebalanceAction } from "../types";
import { formatCurrency } from "../utils/formatCurrency";
import { getPortfolioErrorMessage } from "../utils/getPortfolioErrorMessage";

interface RebalanceResultProps {
  results: RebalanceAction[] | null;
  portfolioError: string | null;
  isResultOutdated: boolean;
  portfolioTotalValue: number | null;
}

const actionStyles = {
  BUY: "bg-emerald-50 text-emerald-800 border-emerald-100",
  SELL: "bg-orange-50 text-orange-800 border-orange-100",
  HOLD: "bg-slate-50 text-slate-600 border-slate-200",
};

const actionIcons = {
  BUY: "↙",
  SELL: "↗",
  HOLD: "−",
};

const actionLabels = {
  BUY: "Comprar acciones",
  SELL: "Vender acciones",
  HOLD: "No requiere cambios",
};

const actionNames = {
  BUY: "Comprar",
  SELL: "Vender",
  HOLD: "Mantener",
};


const RebalanceResult = ({
  results,
  portfolioError,
  isResultOutdated,
  portfolioTotalValue,
}: RebalanceResultProps) => {
  const renderContent = () => {
    // 1. Outdated results
    if (isResultOutdated) {
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <p className="font-semibold">
            Los datos de tu cartera han cambiado
          </p>

          <p className="mt-1">
            Vuelve a calcular el rebalanceo para obtener
            resultados actualizados.
          </p>
        </div>
      );
    }

    // 2. Calculation error
    if (portfolioError) {
      return (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">
            No se pudo calcular el rebalanceo
          </p>

          <p className="mt-1">
            {getPortfolioErrorMessage(portfolioError)}
          </p>
        </div>
      );
    }

    // 3. Initial state
    if (results === null) {
      return (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
          <p className="font-medium text-slate-700">
            Calcula tu primer rebalanceo
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Completa los datos de tu cartera y presiona
            Calcular rebalanceo para conocer las operaciones
            necesarias.
          </p>
        </div>
      );
    }

    // 4. Portfolio without invested capital
    if (portfolioTotalValue === 0) {
      return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          <p className="font-semibold">
            No hay capital invertido
          </p>

          <p className="mt-1">
            Ingresa alguna posición con valor positivo para
            redistribuir tu inversión.
          </p>
        </div>
      );
    }

    // 5. Empty results
    if (results.length === 0) {
      return (
        <p className="text-sm text-slate-500">
          No hay operaciones para mostrar.
        </p>
      );
    }

    // 6. Balanced portfolio
    const isBalanced =
      portfolioTotalValue !== null &&
      portfolioTotalValue > 0 &&
      results.every(({ action }) => action === "HOLD");

    if (isBalanced) {
      return (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <p className="font-semibold">
            Tu cartera está equilibrada
          </p>

          <p className="mt-1">
            No necesitas comprar ni vender acciones.
          </p>
        </div>
      );
    }

    // 7. Calculate operation totals
    const totalBuy = results
      .filter(({ action }) => action === "BUY")
      .reduce((total, { amount }) => total + amount, 0);

    const totalSell = results
      .filter(({ action }) => action === "SELL")
      .reduce((total, { amount }) => total + amount, 0);

    // 8. Display rebalance operations
    return (
      <>
        <p className="flex items-center gap-1.5 text-xs text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          Rebalanceo calculado
        </p>

        {results.map(({ symbol, action, amount }) => (
          <div
            key={symbol}
            className={`
              flex flex-wrap items-center justify-between
              gap-3 rounded-xl border p-4
              ${actionStyles[action]}
            `}
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="text-2xl">
                {actionIcons[action]}
              </span>

              <div>
                <p className="font-semibold">{symbol}</p>

                <p className="text-xs">
                  {actionLabels[action]}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-lg font-semibold tabular-nums">
                {formatCurrency(amount)}
              </p>

              <p className="text-xs font-medium tracking-wide">
                {actionNames[action]}
              </p>
            </div>
          </div>
        ))}

        <div className="space-y-2 border-t border-slate-200 pt-4">
          <div className="flex justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Total ventas
            </span>

            <span className="font-semibold tabular-nums">
              {formatCurrency(totalSell)}
            </span>
          </div>

          <div className="flex justify-between gap-3 text-sm">
            <span className="text-slate-500">
              Total compras
            </span>

            <span className="font-semibold tabular-nums">
              {formatCurrency(totalBuy)}
            </span>
          </div>
        </div>
      </>
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">
          Resultados del rebalanceo
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Operaciones recomendadas para alcanzar tu
          distribución objetivo.
        </p>
      </div>

      <div className="space-y-3" aria-live="polite">
        {renderContent()}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="text-xs leading-relaxed text-slate-500">
          El rebalanceo redistribuye el valor de tus
          inversiones para alcanzar la distribución objetivo.
          Esta simulación no ejecuta operaciones reales.
        </p>
      </div>
    </section>
  );
};

export default RebalanceResult;
