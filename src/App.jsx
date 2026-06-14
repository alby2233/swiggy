import React, { useState, useEffect } from 'react';
import './index.css';
import MetricsCard from './components/MetricsCard';
import ReportsView from './components/ReportsView';

function App() {
  const [activeTab, setActiveTab] = useState('daily');
  
  const getTodayString = () => {
    const d = new Date();
    // Offset for local timezone
    const offset = d.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(d - offset)).toISOString().split('T')[0];
    return localISOTime;
  };

  const initialData = {
    date: getTodayString(),
    earnings: '',
    incentive: '',
    orders: '',
    km: '',
    petrol: '',
    otherExp: ''
  };

  const [data, setData] = useState(initialData);
  const [savedLogs, setSavedLogs] = useState([]);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const logs = localStorage.getItem('swiggyLogs');
    if (logs) {
      setSavedLogs(JSON.parse(logs));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'date') {
      setData(prev => ({ ...prev, [name]: value }));
      return;
    }
    // Allow numbers and decimals
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = () => {
    if (!data.earnings || !data.date) {
      setSaveMessage('Please enter at least earnings and date.');
      setTimeout(() => setSaveMessage(''), 3000);
      return;
    }

    const newLog = {
      ...data,
      id: Date.now() // unique identifier
    };

    // Replace if same date exists, or add new
    let updatedLogs = [...savedLogs];
    const existingIndex = updatedLogs.findIndex(l => l.date === data.date);
    
    if (existingIndex >= 0) {
      updatedLogs[existingIndex] = newLog;
    } else {
      updatedLogs.push(newLog);
    }

    setSavedLogs(updatedLogs);
    localStorage.setItem('swiggyLogs', JSON.stringify(updatedLogs));
    
    setSaveMessage('Saved Successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const earnings = parseFloat(data.earnings) || 0;
  const incentive = parseFloat(data.incentive) || 0;
  const orders = parseInt(data.orders) || 0;
  const km = parseFloat(data.km) || 0;
  const petrol = parseFloat(data.petrol) || 0;
  const otherExp = parseFloat(data.otherExp) || 0;

  const totalExp = petrol + otherExp;
  const totalIncome = earnings + incentive;
  const netProfit = totalIncome - totalExp;
  
  const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
  const profitPerOrder = orders > 0 ? netProfit / orders : 0;
  const profitPerKm = km > 0 ? netProfit / km : 0;
  const costPerKm = km > 0 ? totalExp / km : 0;
  const earningsPerOrder = orders > 0 ? totalIncome / orders : 0;

  const formatCurrency = (val) => `₹${val.toFixed(2)}`;

  return (
    <div className="app-container">
      <header>
        <h1>Delivery Partner Dashboard</h1>
        <p>Calculate your daily earnings, expenses, and true profit.</p>
      </header>

      <div className="tabs">
        <button 
          className={`tab-button ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          Daily Calculator
        </button>
        <button 
          className={`tab-button ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          History & Reports
        </button>
      </div>

      {activeTab === 'daily' ? (
        <div className="dashboard-layout">
          {/* Input Panel */}
          <div className="panel">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              Daily Log
            </h2>
            
            <div className="form-group">
              <label>Date</label>
              <input type="date" name="date" value={data.date} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Order Earnings</label>
              <div className="input-wrapper">
                <span className="input-prefix">₹</span>
                <input type="text" name="earnings" value={data.earnings} onChange={handleChange} className="has-prefix" placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label>Incentive / Bonus</label>
              <div className="input-wrapper">
                <span className="input-prefix">₹</span>
                <input type="text" name="incentive" value={data.incentive} onChange={handleChange} className="has-prefix" placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label>Number of Orders</label>
              <input type="text" name="orders" value={data.orders} onChange={handleChange} placeholder="0" />
            </div>

            <div className="form-group">
              <label>Total Kilometers Driven</label>
              <div className="input-wrapper">
                <input type="text" name="km" value={data.km} onChange={handleChange} placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label>Petrol Expense</label>
              <div className="input-wrapper">
                <span className="input-prefix">₹</span>
                <input type="text" name="petrol" value={data.petrol} onChange={handleChange} className="has-prefix" placeholder="0.00" />
              </div>
            </div>

            <div className="form-group">
              <label>Other Expenses (Food, etc.)</label>
              <div className="input-wrapper">
                <span className="input-prefix">₹</span>
                <input type="text" name="otherExp" value={data.otherExp} onChange={handleChange} className="has-prefix" placeholder="0.00" />
              </div>
            </div>

            <button className="btn-save" onClick={handleSave}>Save Daily Log</button>
            {saveMessage && <div className="save-message">{saveMessage}</div>}
          </div>

          {/* Results Panel */}
          <div className="panel">
            <h2>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
              Profit Analysis
            </h2>
            
            <div className="metrics-grid">
              <div style={{ gridColumn: '1 / -1' }}>
                <MetricsCard 
                  title="Net Profit" 
                  value={formatCurrency(netProfit)} 
                  subText={totalExp > 0 ? `Total Expenses: ${formatCurrency(totalExp)}` : 'Enter expenses to calculate'}
                  subType={netProfit >= 0 ? 'positive' : 'negative'}
                  highlight={true}
                />
              </div>
              
              <MetricsCard 
                title="Profit Margin" 
                value={`${profitMargin.toFixed(1)}%`} 
              />
              
              <MetricsCard 
                title="Earnings per Order" 
                value={formatCurrency(earningsPerOrder)} 
              />
              
              <MetricsCard 
                title="Profit per Order" 
                value={formatCurrency(profitPerOrder)} 
                subType={profitPerOrder > 0 ? 'positive' : 'negative'}
              />
              
              <MetricsCard 
                title="Cost per KM" 
                value={formatCurrency(costPerKm)} 
                subText="Includes petrol & other"
              />
              
              <MetricsCard 
                title="Profit per KM" 
                value={formatCurrency(profitPerKm)} 
                subType={profitPerKm > 0 ? 'positive' : 'negative'}
              />
            </div>
          </div>
        </div>
      ) : (
        <ReportsView logs={savedLogs} />
      )}
    </div>
  );
}

export default App;
