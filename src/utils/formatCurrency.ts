const currencyFormatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

export const formatCurrency = (
    value: number | null
): string => {
    if (value === null || !Number.isFinite(value)) {
        return '—';
    }

    return currencyFormatter.format(value);
};