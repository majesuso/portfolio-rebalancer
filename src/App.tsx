import Header from "./components/Header";
import PortfolioForm from "./components/PortfolioForm";
import PortfolioSummary from "./components/PortfolioSummary";
import RebalanceResult from "./components/RebalanceResult";
import { usePortfolio } from "./hooks/usePortfolio";

function App() {
  const {
    register,
    errors,
    positions,
    positionValues,
    portfolioTotalValue,
    rebalanceResult,
    portfolioError,
    isResultOutdated,
    onRebalance,
  } = usePortfolio();

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-900 font-sans">
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Header />

        <div className="mt-8">
          <PortfolioSummary
            portfolioTotalValue={portfolioTotalValue}
            positions={positions}
          />
        </div>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <PortfolioForm
              register={register}
              errors={errors}
              positions={positions}
              positionValues={positionValues}
              portfolioTotalValue={portfolioTotalValue}
              onSubmit={onRebalance}
            />
          </div>

          <div className="lg:col-span-5">
            <RebalanceResult
              results={rebalanceResult}
              portfolioError={portfolioError}
              isResultOutdated={isResultOutdated}
              portfolioTotalValue={portfolioTotalValue}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
