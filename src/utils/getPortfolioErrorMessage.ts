const portfolioErrorMessages: Record<string, string> = {
  "Stock symbol must not be empty":
    "El símbolo de la acción no puede estar vacío.",

  "Stock price is invalid":
    "El precio debe ser un número válido mayor que cero.",

  "Quantity is invalid":
    "La cantidad debe ser un número válido mayor o igual a cero.",

  "Target allocations must be between 0 and 1":
    "Cada porcentaje debe estar entre 0% y 100%.",

  "Target allocations must add up to 1":
    "La distribución objetivo debe sumar 100%.",

  "Portfolio positions must have unique stock symbols":
    "No puedes tener posiciones duplicadas para una misma acción.",

  "Target allocations must have unique stock symbols":
    "No puedes asignar más de un objetivo a una misma acción.",
};

export const getPortfolioErrorMessage = (error: string): string => {
  return (
    portfolioErrorMessages[error] ??
    "No pudimos calcular el rebalanceo. Revisa los datos ingresados."
  );
};
