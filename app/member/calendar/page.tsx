"use client";
import { useEffect, useState } from "react";
import { listEvents, type CalEvent } from "@/lib/api";
import { Calendar, CalendarDays, Clock, MapPin } from "lucide-react";

export default function MemberCalendarPage() {
  const [items, setItems] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const from = new Date().toISOString().slice(0,10);
    const to = new Date(Date.now() + 1000*60*60*24*60).toISOString().slice(0,10);
    listEvents({ from, to })
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
            <Calendar size={24} />
          </div>
          <div className="header-text">
            <h1>Calendar</h1>
            <p className="header-subtitle">Upcoming events and activities</p>
          </div>
        </div>
      </div>

      <div className="calendar-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading events...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <CalendarDays size={48} />
            </div>
            <h3>No Upcoming Events</h3>
            <p>There are no events scheduled for the next 60 days.</p>
          </div>
        ) : (
          <div className="events-grid">
            {items.map(e => {
              const dateInfo = formatDate(e.date);
              return (
                <div key={e.id} className="event-card-modern">
                  <div className="event-date">
                    <div className="event-day">{dateInfo.day}</div>
                    <div className="event-month">{dateInfo.month}</div>
                  </div>
                  <div className="event-content">
                    <div className="event-header">
                      <h3 className="event-title">{e.title}</h3>
                      <div className="event-badge">
                        <span className="upcoming-badge">Upcoming</span>
                      </div>
                    </div>
                    <div className="event-details">
                      <div className="event-meta">
                        <Calendar size={14} />
                        <span>{dateInfo.weekday}, {dateInfo.month} {dateInfo.day}, {dateInfo.year}</span>
                      </div>
                      {e.location && (
                        <div className="event-meta">
                          <MapPin size={14} />
                          <span>{e.location}</span>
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

