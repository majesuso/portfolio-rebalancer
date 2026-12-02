import { useForm, useWatch } from 'react-hook-form';
import { INITIAL_POSITIONS } from '../constants';
import type { RebalanceAction, PortfolioFormValues, TargetAllocation, PortfolioPositionForm } from '../types';
import { Stock } from '../domain/Stock';
import { Portfolio } from '../domain/Portfolio';
import { PortfolioPosition } from '../domain/PortfolioPosition';
import { useState } from 'react';

interface RebalanceCalculation {
    inputSnapshot: string;
    results: RebalanceAction[];
    error: string | null;
}

const createPortfolio = (
    positions: PortfolioPositionForm[]
): Portfolio => {
    const portfolioPositions: PortfolioPosition[] = [];
    const targetAllocations: TargetAllocation[] = [];

    positions.forEach((position) => {
        const stock = new Stock(position.symbol, position.currentPrice);
        portfolioPositions.push(new PortfolioPosition(stock, position.quantity));
        targetAllocations.push({ stock, percentage: position.targetPercentage / 100 });
    })

    return new Portfolio(
        portfolioPositions,
        targetAllocations
    );
};

export const usePortfolio = () => {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<PortfolioFormValues>({
        defaultValues: {
            positions: INITIAL_POSITIONS,
        },
    });

    const positions = useWatch({
        control,
        name: 'positions',
    });

    const [calculation, setCalculation] = useState<RebalanceCalculation | null>(null);

    const isResultOutdated =
        calculation !== null &&
        calculation.inputSnapshot !== JSON.stringify(positions);
    const rebalanceResult =
        isResultOutdated ? null : calculation?.results ?? null;

    const portfolioError =
        isResultOutdated ? null : calculation?.error ?? null;

    const onRebalance = handleSubmit((data) => {
        const inputSnapshot = JSON.stringify(data.positions);

        try {
            const portfolio = createPortfolio(data.positions);

            setCalculation({
                inputSnapshot,
                results: portfolio.rebalance(),
                error: null,
            });
        } catch (error) {
            setCalculation({
                inputSnapshot,
                results: [],
                error: error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred',
            });
        }
    });

    const positionValues = positions.map((position) => {
        try {
            const stock = new Stock(
                position.symbol,
                position.currentPrice
            );

            const portfolioPosition = new PortfolioPosition(
                stock,
                position.quantity
            );

            const value = portfolioPosition.getValue();

            return Number.isFinite(value) ? value : null;
        } catch {
            return null;
        }
    });

    const portfolioTotalValue = positionValues.every(
        (value) => value !== null
    )
        ? positionValues.reduce<number>(
            (total, value) => total + (value ?? 0),
            0
        )
        : null;


    return ({
        register,
        errors,
        positions,
        positionValues,
        portfolioTotalValue,
        rebalanceResult,
        portfolioError,
        isResultOutdated,
        onRebalance,
    })
}

