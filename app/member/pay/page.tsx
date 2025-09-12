"use client";
import { CreditCard, Smartphone, Shield, Clock, ArrowRight, Gift, Heart } from "lucide-react";

export default function MemberPayPage() {
  return (
    <div className="member-page">
      <div className="page-header">
        <div className="header-content">
          <div className="header-icon">
            <CreditCard size={24} />
          </div>
          <div className="header-text">
            <h1>Give / Pay</h1>
            <p className="header-subtitle">Secure online giving platform</p>
          </div>
        </div>
      </div>

      <div className="coming-soon-container">
        <div className="coming-soon-card">
          <div className="coming-soon-icon">
            <Clock size={48} />
          </div>
          <h2>Coming Soon</h2>
          <p className="coming-soon-description">
            We're working hard to bring you a secure and convenient online giving platform. 
            Soon you'll be able to make tithes, offerings, and contributions directly from this portal.
          </p>
          
          <div className="features-preview">
            <h3>What to Expect</h3>
            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon">
                  <Smartphone size={20} />
                </div>
                <div className="feature-content">
                  <h4>Mobile Money</h4>
                  <p>Pay with MTN, Vodafone, and AirtelTigo mobile money</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <CreditCard size={20} />
                </div>
                <div className="feature-content">
                  <h4>Card Payments</h4>
                  <p>Secure credit and debit card transactions</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <Shield size={20} />
                </div>
                <div className="feature-content">
                  <h4>Secure & Safe</h4>
                  <p>Bank-level security for all transactions</p>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon">
                  <Gift size={20} />
                </div>
                <div className="feature-content">
                  <h4>Multiple Giving</h4>
                  <p>Tithes, offerings, and special contributions</p>
                </div>
              </div>
            </div>
          </div>

          <div className="current-methods">
            <h3>Current Giving Methods</h3>
            <div className="methods-list">
              <div className="method-item">
                <Heart size={16} />
                <span>In-person giving during services</span>
              </div>
              <div className="method-item">
                <CreditCard size={16} />
                <span>Bank transfers and deposits</span>
              </div>
              <div className="method-item">
                <Smartphone size={16} />
                <span>Mobile money to church accounts</span>
              </div>
            </div>
          </div>

          <div className="coming-soon-footer">
            <p>Thank you for your patience as we build this feature for you!</p>
            <div className="notify-section">
              <p>Want to be notified when online giving is available?</p>
              <button className="button secondary">
                <ArrowRight size={16} />
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

