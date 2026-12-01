import { useForm } from 'react-hook-form';
import { INITIAL_POSITIONS } from '../contants';
import type { RebalanceAction, PortfolioFormValues, TargetAllocation, PortfolioPositionForm } from '../types';
import { Stock } from '../types/Stock';
import { Portfolio } from '../types/Portfolio';
import { PortfolioPosition } from '../types/PortfolioPosition';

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
        watch,
        getValues,
        formState: { errors },
    } = useForm<PortfolioFormValues>({
        defaultValues: {
            positions: INITIAL_POSITIONS,
        },
    });

    const positions = watch('positions');

    let portfolioTotalValue: number | null = null;
    let rebalanceResult: RebalanceAction[] = [];
    let portfolioError: string | null = null;

    try {
        const portfolio = createPortfolio(positions);
        portfolioTotalValue = portfolio.getTotalValue();
        rebalanceResult = portfolio.rebalance()

    } catch (error) {
        console.error('Error creating portfolio:', error);
        portfolioError = error instanceof Error
            ? error.message
            : 'An unexpected error occurred';
    }

    return ({
        handleSubmit,
        register,
        watch,
        errors,
        getValues,
        positions,
        portfolioTotalValue,
        rebalanceResult,
        portfolioError
    })
}

