export default function DashboardPage() {
  return (
    <div>
      <h1 className="page-title">Dashboard</h1>

      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-label">Users</div>
          <div className="stat-value">-</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Projects</div>
          <div className="stat-value">-</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Stationery Items</div>
          <div className="stat-value">-</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Orders</div>
          <div className="stat-value">-</div>
        </div>
      </div>
    </div>
  );
}
