import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { SubmitEventHandler } from "react";
import type { PortfolioFormValues, PortfolioPositionForm } from "../types";
import { formatCurrency } from "../utils/formatCurrency";

interface PortfolioFormProps {
  register: UseFormRegister<PortfolioFormValues>;
  errors: FieldErrors<PortfolioFormValues>;
  positions: PortfolioPositionForm[];
  positionValues: (number | null)[];
  portfolioTotalValue: number | null;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
}
const PortfolioForm = ({
  register,
  errors,
  positions,
  positionValues,
  portfolioTotalValue,
  onSubmit,
}: PortfolioFormProps) => {
  const inputStyles = `
    w-full min-w-0 rounded-lg border border-slate-200
    bg-white px-3 py-2.5 text-sm tabular-nums
    outline-none transition
    focus:border-emerald-700
    focus:ring-2 focus:ring-emerald-700/10
  `;

  const labelStyles = "mb-2 block text-xs font-medium text-slate-500";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Posiciones de la cartera</h2>

        <p className="mt-1 text-sm text-slate-500">
          Ajusta tus posiciones, precios y asignación objetivo.
        </p>
      </div>

      <form className="space-y-5" onSubmit={onSubmit}>
        {positions.map((position, index) => {
          const positionValue = positionValues[index] ?? null;
          const priceError = errors.positions?.[index]?.currentPrice;
          const quantityError = errors.positions?.[index]?.quantity;
          const targetPercentageError =
            errors.positions?.[index]?.targetPercentage;
          const currentAllocation =
            positionValue !== null &&
            portfolioTotalValue !== null &&
            portfolioTotalValue > 0
              ? (positionValue / portfolioTotalValue) * 100
              : null;

          return (
            <fieldset
              key={position.symbol}
              className="min-w-0 rounded-xl border border-slate-200 p-4"
            >
              <legend className="sr-only">{position.symbol} posición</legend>

              {/* Stock information */}
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 font-semibold text-slate-700"
                  >
                    {position.symbol.charAt(0)}
                  </div>

                  <div className="min-w-0">
                    <input
                      {...register(`positions.${index}.symbol`)}
                      readOnly
                      aria-label="Stock symbol"
                      className="w-full bg-transparent font-semibold outline-none"
                    />

                    <p className="text-xs text-slate-500">
                      Activo de la cartera
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="font-semibold tabular-nums">
                    {formatCurrency(positionValue)}
                  </p>

                  <p className="text-xs text-slate-500">Valor de la cartera</p>
                </div>
              </div>

              {/* Editable fields */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label>
                  <span className={labelStyles}>Acciones</span>

                  <input
                    type="number"
                    step="any"
                    className={inputStyles}
                    min={0}
                    aria-invalid={Boolean(quantityError)}
                    aria-describedby={
                      quantityError ? `quantity-error-${index}` : undefined
                    }
                    {...register(`positions.${index}.quantity`, {
                      valueAsNumber: true,
                      required: "Ingresa la cantidad de acciones.",
                      validate: (value) =>
                        (Number.isFinite(value) && value >= 0) ||
                        "Ingresa una cantidad mayor o igual a cero.",
                    })}
                  />
                  {quantityError && (
                    <p
                      id={`quantity-error-${index}`}
                      className="mt-1 text-xs text-red-600"
                    >
                      {quantityError.message}
                    </p>
                  )}
                </label>

                <label>
                  <span className={labelStyles}>Precio Actual ($)</span>

                  <input
                    type="number"
                    step="any"
                    className={inputStyles}
                    min={1}
                    aria-invalid={Boolean(priceError)}
                    aria-describedby={
                      priceError ? `price-error-${index}` : undefined
                    }
                    {...register(`positions.${index}.currentPrice`, {
                      valueAsNumber: true,
                      required: "Ingresa el precio de la acción.",
                      validate: (value) =>
                        (Number.isFinite(value) && value > 0) ||
                        "El precio debe ser mayor que cero.",
                    })}
                  />
                  {priceError && (
                    <p
                      id={`price-error-${index}`}
                      className="mt-1 text-xs text-red-600"
                    >
                      {priceError.message}
                    </p>
                  )}
                </label>

                <label>
                  <span className={labelStyles}>Objetivo (%)</span>

                  <input
                    type="number"
                    step="any"
                    min={0}
                    max={100}
                    className={inputStyles}
                    aria-invalid={Boolean(targetPercentageError)}
                    aria-describedby={
                      targetPercentageError
                        ? `target-percentage-error-${index}`
                        : undefined
                    }
                    {...register(`positions.${index}.targetPercentage`, {
                      valueAsNumber: true,
                      required: "Ingresa el porcentaje objetivo.",
                      validate: (value) =>
                        (Number.isFinite(value) &&
                          value >= 0 &&
                          value <= 100) ||
                        "Ingresa un porcentaje entre 0 y 100.",
                    })}
                  />
                  {targetPercentageError && (
                    <p
                      id={`price-error-${index}`}
                      className="mt-1 text-xs text-red-600"
                    >
                      {targetPercentageError.message}
                    </p>
                  )}
                </label>
              </div>

              {/* Current allocation indicator */}
              <div className="mt-5">
                <div className="mb-2 flex justify-between gap-2 text-xs">
                  <span className="text-slate-500">Asignación actual</span>

                  <span className="font-medium tabular-nums">
                    {currentAllocation !== null
                      ? `${currentAllocation.toFixed(1)}%`
                      : "—"}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="h-1.5 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-slate-500 transition-all duration-300 motion-reduce:transition-none"
                    style={{
                      width: currentAllocation
                        ? `${Math.min(100, Math.max(0, currentAllocation))}%`
                        : "0%",
                    }}
                  />
                </div>
              </div>
            </fieldset>
          );
        })}
        <button
          type="submit"
          className="
        w-full rounded-xl bg-[#172D29]
        px-4 py-3 text-sm font-semibold text-white
        transition-colors hover:bg-emerald-900
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-emerald-700
    "
        >
          Calcular rebalanceo
        </button>
      </form>
    </section>
  );
};

export default PortfolioForm;
