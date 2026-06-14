import React from 'react';

const MetricsCard = ({ title, value, subText, subType, highlight = false }) => {
  return (
    <div className={`metric-card ${highlight ? 'highlight' : ''}`}>
      <div className="metric-title">{title}</div>
      <div className="metric-value">{value}</div>
      {subText && (
        <div className={`metric-sub ${subType || ''}`}>
          {subText}
        </div>
      )}
    </div>
  );
};

export default MetricsCard;
