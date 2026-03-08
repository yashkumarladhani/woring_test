import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "./App";
import WalletChart from "./WalletChart";
import Navigation from "./Navigation";
import NotificationCenter from "./NotificationCenter";

// ─── PLANS ───────────────────────────────────────────────────────────────────
const PLANS = [
  { id: "plan1", name: "Plan 1", days: 30, price: 850, dailyReward: 100 },
  { id: "plan2", name: "Plan 2", days: 60, price: 1000, dailyReward: 100 },
  { id: "plan3", name: "Plan 3", days: 90, price: 3000, dailyReward: 100 },
  { id: "plan4", name: "Plan 4", days: 120, price: 5000, dailyReward: 100 },
  { id: "plan5", name: "Plan 5", days: 180, price: 8000, dailyReward: 100 },
];

// ─── 24 DAILY TASKS ──────────────────────────────────────────────────────────
const DAILY_TASKS = [
  { day: 1, task: "Calculate: 25 × 4 = ?", answer: "100" },
  { day: 2, task: "Calculate: 144 ÷ 12 = ?", answer: "12" },
  { day: 3, task: "Calculate: 7² = ?", answer: "49" },
  { day: 4, task: "Calculate: 15% of 200 = ?", answer: "30" },
  { day: 5, task: "Calculate: 56 + 78 − 34 = ?", answer: "100" },
  { day: 6, task: "Calculate: √81 = ?", answer: "9" },
  { day: 7, task: "Calculate: 3³ = ?", answer: "27" },
  { day: 8, task: "Calculate: 50% of 500 = ?", answer: "250" },
  { day: 9, task: "Calculate: 12 × 12 = ?", answer: "144" },
  { day: 10, task: "Calculate: 1000 − 375 = ?", answer: "625" },
  { day: 11, task: "Calculate: 36 ÷ 4 + 5 = ?", answer: "14" },
  { day: 12, task: "Calculate: 8 × 9 = ?", answer: "72" },
  { day: 13, task: "Calculate: 20% of 150 = ?", answer: "30" },
  { day: 14, task: "Calculate: 100 − 37 = ?", answer: "63" },
  { day: 15, task: "Calculate: 6² + 4 = ?", answer: "40" },
  { day: 16, task: "Calculate: 250 ÷ 5 = ?", answer: "50" },
  { day: 17, task: "Calculate: 17 × 3 = ?", answer: "51" },
  { day: 18, task: "Calculate: √100 + √25 = ?", answer: "15" },
  { day: 19, task: "Calculate: 5 × 5 × 5 = ?", answer: "125" },
  { day: 20, task: "Calculate: 45% of 400 = ?", answer: "180" },
  { day: 21, task: "Calculate: 999 − 111 = ?", answer: "888" },
  { day: 22, task: "Calculate: 13 × 7 = ?", answer: "91" },
  { day: 23, task: "Calculate: 2⁸ = ?", answer: "256" },
  { day: 24, task: "Calculate: (10 + 5) × 4 = ?", answer: "60" },
];

// ─── PAYMENT METHODS ─────────────────────────────────────────────────────────
const PAYMENT_METHODS = [
  { id: "jazzcash", name: "JazzCash", icon: "📱", number: "0300-1234567", color: "#e33" },
  { id: "easypaisa", name: "EasyPaisa", icon: "💚", number: "0321-7654321", color: "#0a0" },
  { id: "sadapay", name: "SadaPay", icon: "💰", number: "0311-9876543", color: "#7c3aed" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function Dashboard() {
  const {
    user, wallet, walletHistory, withdrawalRequests,
    onLogout, adjustWallet, createWithdrawalRequest,
    addNotification, paymentRequests = [], createPaymentRequest,
    purchasePlanWithWallet,
  } = useContext(AuthContext);

  // ── Plan modal ──────────────────────────────────────────────────────────────
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [activeTab, setActiveTab] = useState("tasks"); // tasks | payment

  // ── Daily tasks ─────────────────────────────────────────────────────────────
  const [taskAnswer, setTaskAnswer] = useState("");
  const [taskMsg, setTaskMsg] = useState("");

  // Get enrolled plans from localStorage
  const getEnrolled = () => JSON.parse(localStorage.getItem(`enrolled_${user?.gmail}`) || "{}");
  const saveEnrolled = (data) => localStorage.setItem(`enrolled_${user?.gmail}`, JSON.stringify(data));

  const enrolled = user?.gmail ? getEnrolled() : {};

  // ── Payment form ────────────────────────────────────────────────────────────
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0].id);
  const [trackingId, setTrackingId] = useState("");
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotBase64, setScreenshotBase64] = useState("");
  const [payMsg, setPayMsg] = useState("");

  const [showDepositModal, setShowDepositModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  // ── Withdraw ────────────────────────────────────────────────────────────────
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawError, setWithdrawError] = useState("");
  const [withdrawSuccess, setWithdrawSuccess] = useState("");
  const userWithdrawals = withdrawalRequests.filter((r) => r.userEmail === user?.gmail);

  // ── Referral ────────────────────────────────────────────────────────────────
  const [showReferral, setShowReferral] = useState(false);

  // ── Screenshot handler ──────────────────────────────────────────────────────
  const handleScreenshot = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotBase64(reader.result);
    reader.readAsDataURL(file);
  };

  const handleDepositSubmit = () => {
    const amt = Number(depositAmount);
    if (!amt || amt <= 0) { setPayMsg("❌ Please enter a valid amount."); return; }
    if (!trackingId.trim()) { setPayMsg("❌ Please enter the tracking / transaction ID."); return; }
    if (!screenshotBase64) { setPayMsg("❌ Please upload the payment screenshot."); return; }

    const request = {
      id: Date.now().toString(),
      userEmail: user?.gmail,
      planId: null,
      planName: "Wallet Deposit",
      amount: amt,
      paymentMethod: payMethod,
      trackingId: trackingId.trim(),
      screenshot: screenshotBase64,
      status: "pending",
      createdAt: Date.now(),
      type: "deposit",
    };

    if (createPaymentRequest) createPaymentRequest(request);
    setPayMsg("✅ Deposit submitted! Awaiting admin approval.");
    setTrackingId("");
    setDepositAmount("");
    setScreenshotFile(null);
    setScreenshotBase64("");
    setTimeout(() => { setPayMsg(""); setShowDepositModal(false); }, 3000);
  };

  // ── Complete daily task ──────────────────────────────────────────────────────
  const handleTaskSubmit = (plan, task) => {
    const key = `${plan.id}_day${task.day}`;
    const today = getTodayStr();
    const enrolledData = getEnrolled();
    const doneKey = `${key}_done`;
    const dateKey = `${key}_date`;

    if (enrolledData[doneKey]) { setTaskMsg("✅ Already completed!"); return; }
    if (enrolledData[dateKey] === today) { setTaskMsg("⏳ Come back tomorrow for a new task!"); return; }

    if (taskAnswer.trim().toLowerCase() !== task.answer.toLowerCase()) {
      setTaskMsg("❌ Wrong answer. Try again!");
      return;
    }

    enrolledData[doneKey] = true;
    enrolledData[dateKey] = today;
    saveEnrolled(enrolledData);

    adjustWallet(plan.dailyReward);
    if (addNotification) {
      addNotification(user?.gmail, "Task Completed! 🎉", `You earned Rs ${plan.dailyReward} for completing Day ${task.day} task.`, "💰", "success");
    }
    setTaskMsg(`🎉 Correct! Rs ${plan.dailyReward} added to your wallet!`);
    setTaskAnswer("");
    setTimeout(() => setTaskMsg(""), 4000);
  };

  // ── Progress for a plan ──────────────────────────────────────────────────────
  const getPlanProgress = (planId) => {
    const data = getEnrolled();
    return DAILY_TASKS.filter((t) => data[`${planId}_day${t.day}_done`]).length;
  };

  // ── Check if user has approved payment for a plan ───────────────────────────
  const hasApprovedPayment = (planId) => {
    const allPay = JSON.parse(localStorage.getItem("paymentRequests") || "[]");
    return allPay.some((r) => r.userEmail === user?.gmail && r.planId === planId && r.status === "approved");
  };

  const hasPendingPayment = (planId) => {
    const allPay = JSON.parse(localStorage.getItem("paymentRequests") || "[]");
    return allPay.some((r) => r.userEmail === user?.gmail && r.planId === planId && r.status === "pending");
  };

  const handleWithdraw = () => {
    setWithdrawError(""); setWithdrawSuccess("");
    const amount = Number(withdrawAmount);
    if (!amount || amount <= 0) { setWithdrawError("Enter a valid amount."); return; }
    if (!amount || amount > wallet) { setWithdrawError("Insufficient balance."); return; }
    if (userWithdrawals.some((r) => r.status === "pending")) {
      setWithdrawError("You already have a pending withdrawal request.");
      return;
    }
    createWithdrawalRequest(amount, user.gmail);
    setWithdrawAmount("");
    setWithdrawSuccess(`✅ Withdrawal request of Rs ${amount} submitted.`);
    setTimeout(() => { setWithdrawSuccess(""); setShowWithdrawModal(false); }, 3000);
  };

  return (
    <div className="dashboard">
      <Navigation />

      {/* ── Header ── */}
      <header className="top-bar">
        <div>
          <h2>Welcome, {user?.name || user?.gmail}</h2>
          <p className="top-subtitle">Investment Plans Dashboard</p>
        </div>
        <div className="top-right">
          <NotificationCenter />
          <button className="primary-btn deposit-btn" onClick={() => setShowDepositModal(true)}>
            Deposit
          </button>
          <button className="secondary-btn withdraw-btn" onClick={() => setShowWithdrawModal(true)}>
            Withdraw
          </button>
          <div className="wallet-chip">
            Wallet: <span>Rs {wallet.toFixed(0)}</span>
          </div>
          <button className="secondary-btn" onClick={onLogout}>Logout</button>
        </div>
      </header>

      {/* ── Referral ── */}
      {user?.referralCode && (
        <section className="stats-section">
          <div className="stats-card referral-card">
            <div className="referral-header">
              <h3>Your Referral Code</h3>
              <button className="link-btn" onClick={() => setShowReferral(!showReferral)}>
                {showReferral ? "Hide" : "Show"}
              </button>
            </div>
            {showReferral && (
              <div className="referral-content">
                <div className="referral-code-display">
                  <code className="referral-code">{user.referralCode}</code>
                  <button className="copy-btn" onClick={() => { navigator.clipboard.writeText(user.referralCode); alert("Referral code copied!"); }}>
                    📋 Copy
                  </button>
                </div>
                <p className="referral-desc">Share this code with friends! They'll get a bonus when they sign up.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Plans Grid ── */}
      <section className="stats-section">
        <h3 style={{ color: "var(--accent)", marginBottom: "1rem", fontSize: "1.3rem" }}>📊 Investment Plans</h3>
        <div className="plans-grid">
          {PLANS.map((plan) => {
            const approved = hasApprovedPayment(plan.id);
            const pending = hasPendingPayment(plan.id);
            const progress = getPlanProgress(plan.id);
            return (
              <div key={plan.id} className={`plan-invest-card ${approved ? "unlocked" : "locked"}`}>
                <div className="plan-invest-header">
                  <h3>{plan.name}</h3>
                  <span className="plan-invest-badge">{plan.days} Days</span>
                </div>
                <div className="plan-invest-price">Rs {plan.price.toLocaleString()}</div>
                <div className="plan-invest-meta">
                  <span>📅 {plan.days} daily tasks</span>
                  <span>💰 Rs {plan.dailyReward}/task</span>
                </div>
                <div className="plan-invest-earn">
                  Total Earn: <strong>Rs {(plan.dailyReward * 24).toLocaleString()}</strong>
                </div>

                {approved && (
                  <div className="plan-progress-bar-wrap">
                    <div className="plan-progress-bar" style={{ width: `${(progress / DAILY_TASKS.length) * 100}%` }} />
                    <span className="plan-progress-label">{progress}/{DAILY_TASKS.length} tasks done</span>
                  </div>
                )}

                <div className="plan-invest-actions">
                  {approved ? (
                    <button className="primary-btn" onClick={() => { setSelectedPlan(plan); setActiveTab("tasks"); setTaskMsg(""); setTaskAnswer(""); }}>
                      📋 View Tasks
                    </button>
                  ) : pending ? (
                    <button className="secondary-btn" disabled>⏳ Approval Pending</button>
                  ) : (
                    <button className="primary-btn buy-plan-btn" onClick={() => {
                      if (wallet >= plan.price) {
                        if (window.confirm(`Buy ${plan.name} for Rs ${plan.price.toLocaleString()}?`)) {
                          purchasePlanWithWallet(plan);
                        }
                      } else {
                        alert(`Insufficient wallet balance. You need Rs ${plan.price.toLocaleString()} for this plan. Please deposit funds.`);
                      }
                    }}>
                      💳 Buy Plan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Deposit Modal ── */}
      {showDepositModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === "modal-overlay") setShowDepositModal(false); }}>
          <div className="modal-box payment-modal">
            <button className="modal-close" onClick={() => setShowDepositModal(false)}>✕</button>
            <h3>💰 Deposit to Wallet</h3>
            <p className="plan-subtitle">Add funds to purchase investment plans.</p>

            <div className="field">
              <label>Amount to Deposit (Rs)</label>
              <input
                type="number"
                min="1"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="e.g. 1000"
              />
            </div>

            <div className="payment-methods-list">
              {PAYMENT_METHODS.map((pm) => (
                <label key={pm.id} className={`payment-method-option ${payMethod === pm.id ? "selected" : ""}`}>
                  <input type="radio" name="payMethod" value={pm.id} checked={payMethod === pm.id} onChange={() => setPayMethod(pm.id)} />
                  <span className="pm-icon">{pm.icon}</span>
                  <div>
                    <div className="pm-name">{pm.name}</div>
                    <div className="pm-number">{pm.number}</div>
                  </div>
                </label>
              ))}
            </div>

            <p className="payment-instruction">
              Send the exact amount to the selected account number above, then fill in details below.
            </p>

            <div className="field">
              <label>Transaction / Tracking ID</label>
              <input
                type="text"
                value={trackingId}
                onChange={(e) => setTrackingId(e.target.value)}
                placeholder="Enter your transaction ID"
              />
            </div>

            <div className="field">
              <label>Upload Payment Screenshot</label>
              <input type="file" accept="image/*" onChange={handleScreenshot} />
              {screenshotBase64 && (
                <img src={screenshotBase64} alt="Preview" style={{ marginTop: "0.5rem", maxWidth: "100%", maxHeight: "150px", borderRadius: "8px" }} />
              )}
            </div>

            {payMsg && <div className={payMsg.startsWith("✅") ? "success-message" : "error"}>{payMsg}</div>}

            <button className="primary-btn" style={{ width: "100%", marginTop: "1rem" }} onClick={handleDepositSubmit}>
              Submit Deposit Proof
            </button>
          </div>
        </div>
      )}

      {/* ── Withdraw Modal ── */}
      {showWithdrawModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === "modal-overlay") setShowWithdrawModal(false); }}>
          <div className="modal-box tasks-modal">
            <button className="modal-close" onClick={() => setShowWithdrawModal(false)}>✕</button>
            <h3>💳 Withdraw Funds</h3>
            <div className="wallet-balance-display" style={{ marginBottom: "1rem" }}>
              <span className="wallet-label">Current Balance</span>
              <span className="wallet-big">Rs {wallet.toFixed(0)}</span>
            </div>
            <p className="plan-subtitle">Request a withdrawal from your wallet balance. Admin approval required.</p>

            <div className="withdraw-form" style={{ background: "transparent", padding: 0, boxShadow: "none" }}>
              <div className="field">
                <label>Amount to Withdraw (Rs)</label>
                <input
                  type="number"
                  min="1"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="e.g. 500"
                  disabled={userWithdrawals.some((r) => r.status === "pending")}
                />
              </div>
              {withdrawError && <div className="error">{withdrawError}</div>}
              {withdrawSuccess && <div className="success-message">{withdrawSuccess}</div>}
              {userWithdrawals.some((r) => r.status === "pending") && (
                <div className="info-message">⏳ You have a pending withdrawal request.</div>
              )}
              <button
                className="primary-btn"
                style={{ width: "100%", marginTop: "1rem" }}
                onClick={handleWithdraw}
                disabled={userWithdrawals.some((r) => r.status === "pending")}
              >
                Submit Withdraw Request
              </button>
            </div>

            {userWithdrawals.length > 0 && (
              <div className="withdrawal-history" style={{ marginTop: "2rem" }}>
                <h4>Withdrawal History</h4>
                <div className="withdrawal-list" style={{ maxHeight: "200px", overflowY: "auto" }}>
                  {userWithdrawals.map((req) => (
                    <div key={req.id} className={`withdrawal-item ${req.status}`}>
                      <div className="withdrawal-info">
                        <span className="withdrawal-amount">Rs {req.amount}</span>
                        <span className={`withdrawal-status ${req.status}`}>
                          {req.status === "pending" && "⏳ Pending"}
                          {req.status === "approved" && "✅ Approved"}
                          {req.status === "rejected" && "❌ Rejected"}
                        </span>
                      </div>
                      <div className="withdrawal-date">{new Date(req.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Daily Tasks Modal ── */}
      {selectedPlan && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.className === "modal-overlay") setSelectedPlan(null); }}>
          <div className="modal-box tasks-modal">
            <button className="modal-close" onClick={() => setSelectedPlan(null)}>✕</button>
            <h3>📋 {selectedPlan.name} — Daily Tasks</h3>
            <p className="plan-subtitle">Complete 1 task per day to earn Rs {selectedPlan.dailyReward}.</p>

            <div className="tasks-list">
              {DAILY_TASKS.map((task) => {
                const enrolledData = getEnrolled();
                const isDone = !!enrolledData[`${selectedPlan.id}_day${task.day}_done`];
                const isToday = enrolledData[`${selectedPlan.id}_day${task.day}_date`] === getTodayStr();

                return (
                  <div key={task.day} className={`task-item ${isDone ? "task-done" : ""}`}>
                    <div className="task-day-badge">Day {task.day}</div>
                    <div className="task-content">
                      <div className="task-question">{task.task}</div>
                      {isDone ? (
                        <div className="task-done-label">✅ Completed — Rs {selectedPlan.dailyReward} earned</div>
                      ) : (
                        <div className="task-answer-row">
                          <input
                            type="text"
                            placeholder="Your answer..."
                            value={taskAnswer}
                            onChange={(e) => setTaskAnswer(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter") handleTaskSubmit(selectedPlan, task); }}
                          />
                          <button className="mini-btn buy" onClick={() => handleTaskSubmit(selectedPlan, task)}>
                            Submit
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="task-reward">💰 Rs {selectedPlan.dailyReward}</div>
                  </div>
                );
              })}
            </div>
            {taskMsg && <div className={taskMsg.startsWith("🎉") || taskMsg.startsWith("✅") ? "success-message" : taskMsg.startsWith("⏳") ? "info-message" : "error"} style={{ marginTop: "1rem" }}>{taskMsg}</div>}
          </div>
        </div>
      )}



      {/* ── My Payment Requests ── */}
      {(() => {
        const allPay = JSON.parse(localStorage.getItem("paymentRequests") || "[]");
        const myPay = allPay.filter((r) => r.userEmail === user?.gmail);
        if (myPay.length === 0) return null;
        return (
          <section className="stats-section">
            <div className="stats-card">
              <h3>📑 My Payment Requests</h3>
              <div className="payment-requests-list">
                {myPay.map((req) => (
                  <div key={req.id} className={`payment-request-item ${req.status}`}>
                    <div className="pr-left">
                      <span className="pr-plan">{req.planName}</span>
                      <span className="pr-method">{req.paymentMethod}</span>
                      <span className="pr-amount">Rs {req.amount.toLocaleString()}</span>
                    </div>
                    <div className="pr-right">
                      <span className={`pr-status ${req.status}`}>
                        {req.status === "pending" && "⏳ Pending"}
                        {req.status === "approved" && "✅ Approved — Plan Unlocked!"}
                        {req.status === "rejected" && "❌ Rejected"}
                      </span>
                      <span className="pr-date">{new Date(req.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })()}

      {/* ── Wallet Chart ── */}
      <section className="stats-section">
        <div className="stats-card">
          <h3>Wallet Statistics</h3>
          <p className="plan-subtitle">Real-time wallet changes.</p>
          <WalletChart history={walletHistory} />
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
