import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../../hooks/useAuth';

export default function Layout() {
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" end>Backtest</NavLink>
        {user && (
          <>
            <NavLink to="/history">Saved</NavLink>
            <NavLink to="/leagues">Leagues</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </>
        )}
        <span className="nav-spacer" />
        {status === 'ready' &&
          (user ? (
            <>
              <span className="muted">Hi, {user.firstName}</span>
              <button type="button" className="link-button" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          ))}
      </nav>

      <h1><Link to="/" className="title-link">BearCharts</Link></h1>

      <main>
        <Outlet />
      </main>

      <footer className="footer">
        <p>Past performance does not predict future results. BearCharts is a class project, not financial advice.</p>
        <p>
          Price data by <a href="https://www.coingecko.com" target="_blank" rel="noreferrer">CoinGecko</a>. Charts by{' '}
          <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer">TradingView Lightweight Charts</a>.
        </p>
      </footer>
    </>
  );
}
