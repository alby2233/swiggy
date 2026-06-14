import React, { useMemo } from 'react';
import MetricsCard from './MetricsCard';

const ReportsView = ({ logs }) => {
  const getStartOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  const today = getStartOfDay(new Date());
  
  // Weekly calculations (last 7 days)
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);

  // Monthly calculations (current calendar month)
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const aggregateData = (filterFn) => {
    return logs.filter(log => {
      const logDate = getStartOfDay(new Date(log.date));
      return filterFn(logDate);
    }).reduce((acc, log) => {
      acc.earnings += parseFloat(log.earnings) || 0;
      acc.incentive += parseFloat(log.incentive) || 0;
      acc.orders += parseInt(log.orders) || 0;
      acc.km += parseFloat(log.km) || 0;
      acc.petrol += parseFloat(log.petrol) || 0;
      acc.otherExp += parseFloat(log.otherExp) || 0;
      return acc;
    }, { earnings: 0, incentive: 0, orders: 0, km: 0, petrol: 0, otherExp: 0 });
  };

  const weeklyData = useMemo(() => aggregateData(d => d >= sevenDaysAgo && d <= today), [logs]);
  const monthlyData = useMemo(() => aggregateData(d => d >= startOfMonth && d <= today), [logs]);

  const calculateMetrics = (data) => {
    const totalExp = data.petrol + data.otherExp;
    const totalIncome = data.earnings + (data.incentive || 0);
    const netProfit = totalIncome - totalExp;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
    return { ...data, totalExp, totalIncome, netProfit, profitMargin };
  };

  const weekMetrics = calculateMetrics(weeklyData);
  const monthMetrics = calculateMetrics(monthlyData);

  const formatCurrency = (val) => `₹${val.toFixed(2)}`;

  if (logs.length === 0) {
    return (
      <div className="panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <h2 style={{ justifyContent: 'center', marginBottom: '1rem' }}>No Data Available</h2>
        <p style={{ color: 'var(--text-muted)' }}>Save your daily logs to see weekly and monthly reports.</p>
      </div>
    );
  }

  return (
    <div className="reports-container">
      <div className="panel" style={{ marginBottom: '2rem' }}>
        <h2>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--swiggy-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          Last 7 Days
        </h2>
        <div className="metrics-grid">
          <div style={{ gridColumn: '1 / -1' }}>
            <MetricsCard 
              title="Weekly Profit" 
              value={formatCurrency(weekMetrics.netProfit)} 
              subText={`From ${formatCurrency(weekMetrics.totalIncome)} earnings`}
              subType={weekMetrics.netProfit >= 0 ? 'positive' : 'negative'}
              highlight={true}
            />
          </div>
          <MetricsCard title="Total Orders" value={weekMetrics.orders} />
          <MetricsCard title="Total Distance" value={`${weekMetrics.km.toFixed(1)} km`} />
          <MetricsCard title="Total Expenses" value={formatCurrency(weekMetrics.totalExp)} subText={`Petrol: ${formatCurrency(weekMetrics.petrol)}`} />
        </div>
      </div>

      <div className="panel">
        <h2>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--swiggy-orange)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
          This Month
        </h2>
        <div className="metrics-grid">
          <div style={{ gridColumn: '1 / -1' }}>
            <MetricsCard 
              title="Monthly Profit" 
              value={formatCurrency(monthMetrics.netProfit)} 
              subText={`From ${formatCurrency(monthMetrics.totalIncome)} earnings`}
              subType={monthMetrics.netProfit >= 0 ? 'positive' : 'negative'}
              highlight={true}
            />
          </div>
          <MetricsCard title="Total Orders" value={monthMetrics.orders} />
          <MetricsCard title="Total Distance" value={`${monthMetrics.km.toFixed(1)} km`} />
          <MetricsCard title="Total Expenses" value={formatCurrency(monthMetrics.totalExp)} subText={`Petrol: ${formatCurrency(monthMetrics.petrol)}`} />
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
