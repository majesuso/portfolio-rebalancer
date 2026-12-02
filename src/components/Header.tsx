const Header = () => {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-slate-500">
          Gestión de inversiones
        </p>

        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Portfolio Rebalancer
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Gestiona tus inversiones y equilibra tu cartera.
        </p>
      </div>
    </header>
  );
};

export default Header;
