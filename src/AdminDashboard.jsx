import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./App";

function AdminDashboard() {
  const {
    user, wallet, onLogout, referralCode,
    withdrawalRequests, approveWithdrawal, rejectWithdrawal,
    paymentRequests = [], approvePaymentRequest, rejectPaymentRequest,
  } = useContext(AuthContext);
  const navigate = useNavigate();

  const [filterStatus, setFilterStatus] = useState("all");
  const [payFilter, setPayFilter] = useState("all");
  const [viewScreenshot, setViewScreenshot] = useState(null); // base64 string to preview

  const { totalUsers, users } = useMemo(() => {
    const stored = JSON.parse(localStorage.getItem("users") || "[]");
    return { totalUsers: stored.length, users: stored };
  }, []);

  // ── Withdrawals ──────────────────────────────────────────────────────────
  const pendingWithdrawals = withdrawalRequests.filter((r) => r.status === "pending");
  const totalPendingAmount = pendingWithdrawals.reduce((s, r) => s + r.amount, 0);

  const filteredWithdrawals = useMemo(() => {
    if (filterStatus === "all") return withdrawalRequests;
    return withdrawalRequests.filter((r) => r.status === filterStatus);
  }, [withdrawalRequests, filterStatus]);

  // ── Payment Requests ─────────────────────────────────────────────────────
  const pendingPayments = paymentRequests.filter((r) => r.status === "pending");

  const filteredPayments = useMemo(() => {
    if (payFilter === "all") return paymentRequests;
    return paymentRequests.filter((r) => r.status === payFilter);
  }, [paymentRequests, payFilter]);

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleApproveW = (id) => { if (window.confirm("Approve this withdrawal?")) approveWithdrawal(id); };
  const handleRejectW = (id) => { if (window.confirm("Reject this withdrawal?")) rejectWithdrawal(id); };
  const handleApproveP = (id) => { if (window.confirm("Approve this payment and unlock the plan?")) approvePaymentRequest(id); };
  const handleRejectP = (id) => { if (window.confirm("Reject this payment?")) rejectPaymentRequest(id); };
  const handleLogout = () => { onLogout(); navigate("/auth"); };

  // Badge helpers
  const statusBadge = (s) => (
    <span className={`status-badge ${s}`}>
      {s === "pending" && "⏳ Pending"}
      {s === "approved" && "✅ Approved"}
      {s === "rejected" && "❌ Rejected"}
    </span>
  );

  const PAYMENT_METHODS_LABEL = { jazzcash: "JazzCash 📱", easypaisa: "EasyPaisa 💚", sadapay: "SadaPay 💰" };

  return (
    <div className="dashboard admin-dashboard">

      {/* ── Screenshot preview overlay ── */}
      {viewScreenshot && (
        <div className="modal-overlay" onClick={() => setViewScreenshot(null)}>
          <div className="modal-box" style={{ maxWidth: 600, textAlign: "center" }}>
            <button className="modal-close" onClick={() => setViewScreenshot(null)}>✕</button>
            <h3 style={{ marginBottom: "1rem" }}>Payment Screenshot</h3>
            <img src={viewScreenshot} alt="Payment proof" style={{ maxWidth: "100%", borderRadius: "10px" }} />
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <header className="top-bar">
        <div>
          <h2>Admin Panel</h2>
          <p className="top-subtitle">Manage users, payments and withdrawals.</p>
        </div>
        <div className="top-right">
          <div className="wallet-chip admin-chip">
            Platform Wallet: <span>Rs {wallet.toFixed(0)}</span>
          </div>
          <button className="secondary-btn" onClick={() => navigate("/dashboard")}>User View</button>
          <button className="secondary-btn" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      {/* ── Stats ── */}
      <section className="admin-grid">
        <div className="admin-card">
          <h3>Total Users</h3>
          <p className="admin-number">{totalUsers}</p>
          <p className="admin-muted">All registered users.</p>
        </div>
        <div className="admin-card">
          <h3>Referral Code</h3>
          <p className="admin-ref">{referralCode}</p>
          <p className="admin-muted">Users need this to register.</p>
        </div>
        <div className="admin-card warning-card">
          <h3>Pending Payments</h3>
          <p className="admin-number">{pendingPayments.length}</p>
          <p className="admin-muted">Plan payments awaiting approval.</p>
        </div>
        <div className="admin-card warning-card">
          <h3>Pending Withdrawals</h3>
          <p className="admin-number">{pendingWithdrawals.length}</p>
          <p className="admin-amount">Rs {totalPendingAmount.toFixed(0)}</p>
          <p className="admin-muted">Withdrawals awaiting your approval.</p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          PAYMENT REQUESTS (Plan Purchases)
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="stats-section">
        <div className="stats-card admin-users-card">
          <h3>💳 Plan Payment Requests</h3>
          <p className="plan-subtitle">
            Review payment proofs submitted by users. Approve to unlock their plan.
          </p>

          <div className="filter-buttons">
            {["all", "pending", "approved", "rejected"].map((s) => (
              <button
                key={s}
                className={`filter-btn ${payFilter === s ? "active" : ""}`}
                onClick={() => setPayFilter(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)} ({paymentRequests.filter((r) => s === "all" || r.status === s).length})
              </button>
            ))}
          </div>

          {filteredPayments.length === 0 ? (
            <div className="chart-empty">No payment requests found.</div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Tracking ID</th>
                    <th>Screenshot</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((req) => (
                    <tr key={req.id} className={req.status}>
                      <td>{req.userEmail}</td>
                      <td><strong>{req.planName}</strong></td>
                      <td className="amount-cell">Rs {req.amount?.toLocaleString()}</td>
                      <td>{PAYMENT_METHODS_LABEL[req.paymentMethod] || req.paymentMethod}</td>
                      <td><code style={{ fontSize: "0.78rem" }}>{req.trackingId}</code></td>
                      <td>
                        {req.screenshot ? (
                          <button
                            className="approve-btn"
                            style={{ padding: "4px 10px", fontSize: "0.8rem" }}
                            onClick={() => setViewScreenshot(req.screenshot)}
                          >
                            🖼 View
                          </button>
                        ) : "—"}
                      </td>
                      <td>{statusBadge(req.status)}</td>
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        {req.status === "pending" ? (
                          <>
                            <button className="approve-btn" onClick={() => handleApproveP(req.id)}>✅ Approve</button>
                            <button className="reject-btn" onClick={() => handleRejectP(req.id)}>❌ Reject</button>
                          </>
                        ) : (
                          <span className="processed-date">
                            {req.processedAt && new Date(req.processedAt).toLocaleDateString()}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          WITHDRAWAL REQUESTS
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="stats-section">
        <div className="stats-card admin-users-card">
          <h3>💸 Withdrawal Requests</h3>
          <p className="plan-subtitle">Manage withdrawal requests from users.</p>

          <div className="filter-buttons">
            {["all", "pending", "approved", "rejected"].map((s) => (
              <button
                key={s}
                className={`filter-btn ${filterStatus === s ? "active" : ""}`}
                onClick={() => setFilterStatus(s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)} ({withdrawalRequests.filter((r) => s === "all" || r.status === s).length})
              </button>
            ))}
          </div>

          {filteredWithdrawals.length === 0 ? (
            <div className="chart-empty">No withdrawal requests found.</div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr>
                    <th>User Email</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWithdrawals.map((req) => (
                    <tr key={req.id} className={req.status}>
                      <td>{req.userEmail}</td>
                      <td className="amount-cell">Rs {req.amount?.toFixed(0)}</td>
                      <td>{statusBadge(req.status)}</td>
                      <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                      <td className="actions-cell">
                        {req.status === "pending" ? (
                          <>
                            <button className="approve-btn" onClick={() => handleApproveW(req.id)}>Approve</button>
                            <button className="reject-btn" onClick={() => handleRejectW(req.id)}>Reject</button>
                          </>
                        ) : (
                          <span className="processed-date">
                            {req.processedAt && new Date(req.processedAt).toLocaleDateString()}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* ── Registered Users ── */}
      <section className="stats-section">
        <div className="stats-card admin-users-card">
          <h3>👥 Registered Users</h3>
          <p className="plan-subtitle">Overview of all registered users.</p>
          {users.length === 0 ? (
            <div className="chart-empty">No users have signed up yet.</div>
          ) : (
            <div className="admin-users-table-wrapper">
              <table className="admin-users-table">
                <thead>
                  <tr><th>Name</th><th>Email</th></tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.gmail}>
                      <td>{u.name || "—"}</td>
                      <td>{u.gmail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
