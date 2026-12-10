import React from 'react';

export default function StatCard({
  label,
  value,
  description,
  icon: Icon,
  tone = 'terracotta',
}) {
  return (
    <article className="stat-card">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <div className={`stat-card__icon stat-card__icon--${tone}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="stat-card__value">{value}</div>
      <p className="stat-card__desc">{description}</p>
    </article>
  );
}
