"use client";
import { useEffect, useMemo, useState } from "react";
import { portalListTithes, type Transaction } from "@/lib/api";
import { CreditCard, TrendingUp, Calendar, DollarSign, Receipt } from "lucide-react";

export default function MemberTithesPage() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => { 
    portalListTithes()
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false)); 
  }, []);
  
  const total = useMemo(() => items.reduce((s, t) => s + (t.amount || 0), 0), [items]);
  const thisMonth = useMemo(() => {
    const now = new Date();
    const thisMonthItems = items.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    });
    return thisMonthItems.reduce((s, t) => s + (t.amount || 0), 0);
  }, [items]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      year: date.getFullYear(),
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' })
    };
  };

  return (
    <div className="member-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <CreditCard size={24} />
          </div>
          <div className="header-text">
            <h1>My Tithes</h1>
            <p className="header-subtitle">Your giving history and records</p>
          </div>
        </div>
      </div>

      <div className="tithes-summary">
        <div className="summary-card">
          <div className="summary-icon">
            <TrendingUp size={24} />
          </div>
          <div className="summary-content">
            <h3>Total Given</h3>
            <p className="summary-amount">GH¢ {total.toFixed(2)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">
            <Calendar size={24} />
          </div>
          <div className="summary-content">
            <h3>This Month</h3>
            <p className="summary-amount">GH¢ {thisMonth.toFixed(2)}</p>
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-icon">
            <Receipt size={24} />
          </div>
          <div className="summary-content">
            <h3>Total Records</h3>
            <p className="summary-amount">{items.length}</p>
          </div>
        </div>
      </div>

      <div className="tithes-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading tithe records...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CreditCard size={48} />
            </div>
            <h3>No Tithe Records</h3>
            <p>You haven't made any tithe contributions yet. Start your giving journey today!</p>
          </div>
        ) : (
          <div className="tithes-list">
            {items.map(t => {
              const dateInfo = formatDate(t.date);
              return (
                <div key={t.id} className="tithe-card-modern">
                  <div className="tithe-date">
                    <div className="tithe-day">{dateInfo.day}</div>
                    <div className="tithe-month">{dateInfo.month}</div>
                  </div>
                  <div className="tithe-content">
                    <div className="tithe-header">
                      <h3 className="tithe-title">Tithe Contribution</h3>
                      <div className="tithe-amount">GH¢ {t.amount.toFixed(2)}</div>
                    </div>
                    <div className="tithe-details">
                      <div className="tithe-meta">
                        <Calendar size={14} />
                        <span>{dateInfo.weekday}, {dateInfo.month} {dateInfo.day}, {dateInfo.year}</span>
                      </div>
                      {t.memo && (
                        <div className="tithe-memo">
                          <Receipt size={14} />
                          <span>{t.memo}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

