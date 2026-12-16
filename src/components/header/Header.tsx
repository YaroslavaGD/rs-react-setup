import './Header.css';
export function Header() {
  return (
    <header className="app-header">
      <h1 className="app-header__title">Weather Dashboard</h1>
      <p className="app-header__meta">
        System: Weather_Diagnostic_v2.09 // Localized sector monitor
      </p>
    </header>
  );
}
