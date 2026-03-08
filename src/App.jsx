import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";
import AdminDashboard from "./AdminDashboard";
import Profile from "./Profile";
import Settings from "./Settings";

const REFERRAL_CODE = "REF123";

export const AuthContext = React.createContext(null);

function App() {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(0);
  const [walletHistory, setWalletHistory] = useState([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [paymentRequests, setPaymentRequests] = useState([]);

  // Load from localStorage on first render
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedWallet = localStorage.getItem("wallet");
    const storedHistory = localStorage.getItem("walletHistory");
    const storedWithdrawals = localStorage.getItem("withdrawalRequests");
    const storedTransactions = localStorage.getItem("transactions");
    const storedNotifications = localStorage.getItem("notifications");
    const storedPayments = localStorage.getItem("paymentRequests");
    if (storedUser) setUser(JSON.parse(storedUser));
    if (storedWallet) setWallet(Number(storedWallet));
    if (storedHistory) setWalletHistory(JSON.parse(storedHistory));
    if (storedWithdrawals) setWithdrawalRequests(JSON.parse(storedWithdrawals));
    if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
    if (storedPayments) setPaymentRequests(JSON.parse(storedPayments));
  }, []);

  // Keep wallet + history + withdrawals + transactions in localStorage
  useEffect(() => {
    localStorage.setItem("wallet", wallet.toString());
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem("walletHistory", JSON.stringify(walletHistory));
  }, [walletHistory]);

  useEffect(() => {
    localStorage.setItem("withdrawalRequests", JSON.stringify(withdrawalRequests));
  }, [withdrawalRequests]);

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("paymentRequests", JSON.stringify(paymentRequests));
  }, [paymentRequests]);

  const addWalletPoint = (newBalance) => {
    setWalletHistory((prev) => [
      ...prev,
      { t: Date.now(), balance: newBalance },
    ]);
  };

  const generateReferralCode = (email) => {
    const code = `REF${email.substring(0, 3).toUpperCase()}${Math.floor(Math.random() * 1000)}`;
    return code;
  };

  const addNotification = (userEmail, title, message, icon = "🔔", type = "info") => {
    const newNotif = {
      id: Date.now().toString(),
      userEmail,
      title,
      message,
      icon,
      type,
      read: false,
      timestamp: Date.now(),
    };
    setNotifications((prev) => [...prev, newNotif]);
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  };

  const handleLoginSignupSuccess = (userData, isFirstLogin) => {
    // Generate referral code if doesn't exist
    if (!userData.referralCode) {
      userData.referralCode = generateReferralCode(userData.gmail);
    }

    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));

    // Load user-specific wallet
    const userWalletKey = `wallet_${userData.gmail}`;
    const storedUserWallet = localStorage.getItem(userWalletKey);
    let userWallet = storedUserWallet ? Number(storedUserWallet) : wallet;

    if (isFirstLogin) {
      const bonus = 10;
      userWallet = userWallet + bonus;
      localStorage.setItem(userWalletKey, userWallet.toString());
      setWallet(userWallet);
      addWalletPoint(userWallet);
      addNotification(
        userData.gmail,
        "Welcome Bonus!",
        `You received a $${bonus} welcome bonus!`,
        "🎉",
        "success"
      );
    } else {
      if (storedUserWallet) {
        setWallet(userWallet);
      }
      addWalletPoint(userWallet);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const adjustWallet = (delta) => {
    setWallet((prev) => {
      const next = prev + delta;
      addWalletPoint(next);
      // Update user-specific wallet
      if (user?.gmail) {
        const userWalletKey = `wallet_${user.gmail}`;
        localStorage.setItem(userWalletKey, next.toString());
      }
      return next;
    });
  };

  const createWithdrawalRequest = (amount, userEmail) => {
    const newRequest = {
      id: Date.now().toString(),
      userEmail,
      amount,
      status: "pending",
      createdAt: Date.now(),
      processedAt: null,
    };
    setWithdrawalRequests((prev) => [...prev, newRequest]);
    addNotification(
      userEmail,
      "Withdrawal Request Submitted",
      `Your withdrawal request of $${amount.toFixed(2)} is pending admin approval.`,
      "💰",
      "info"
    );
    return newRequest;
  };

  const approveWithdrawal = (requestId) => {
    setWithdrawalRequests((prev) => {
      const updated = prev.map((req) => {
        if (req.id === requestId && req.status === "pending") {
          // Deduct from user's wallet
          const userWalletKey = `wallet_${req.userEmail}`;
          const userWallet = Number(localStorage.getItem(userWalletKey) || "0");
          const newBalance = Math.max(0, userWallet - req.amount);
          localStorage.setItem(userWalletKey, newBalance.toString());

          // If this is the current logged-in user, update their wallet state
          if (user && user.gmail === req.userEmail) {
            setWallet(newBalance);
            addWalletPoint(newBalance);
          }

          addNotification(
            req.userEmail,
            "Withdrawal Approved",
            `Your withdrawal of $${req.amount.toFixed(2)} has been approved and processed.`,
            "✅",
            "success"
          );

          return {
            ...req,
            status: "approved",
            processedAt: Date.now(),
          };
        }
        return req;
      });
      return updated;
    });
  };

  const rejectWithdrawal = (requestId) => {
    setWithdrawalRequests((prev) => {
      return prev.map((req) => {
        if (req.id === requestId && req.status === "pending") {
          addNotification(
            req.userEmail,
            "Withdrawal Rejected",
            `Your withdrawal request of $${req.amount.toFixed(2)} has been rejected. Please contact support.`,
            "❌",
            "error"
          );
          return {
            ...req,
            status: "rejected",
            processedAt: Date.now(),
          };
        }
        return req;
      });
    });
  };

  const addTransaction = (type, planLabel, price, planName) => {
    const newTransaction = {
      id: Date.now().toString(),
      userEmail: user?.gmail,
      type, // 'buy' or 'sell'
      planLabel,
      price,
      planName,
      timestamp: Date.now(),
    };
    setTransactions((prev) => [...prev, newTransaction]);

    addNotification(
      user?.gmail,
      `Plan ${type === 'buy' ? 'Purchased' : 'Sold'}`,
      `You ${type === 'buy' ? 'bought' : 'sold'} ${planLabel} (${planName}) for Rs ${price}`,
      type === 'buy' ? '📥' : '📤',
      'success'
    );
  };

  const getUserTransactions = (userEmail) => {
    return transactions.filter(t => t.userEmail === userEmail);
  };

  const getUserPortfolio = (userEmail) => {
    const userTrans = getUserTransactions(userEmail);
    const purchased = {};
    const sold = [];

    userTrans.forEach(trans => {
      const key = `${trans.planName}-${trans.planLabel}-${trans.price}`;
      if (trans.type === 'buy') {
        purchased[key] = (purchased[key] || 0) + 1;
      } else if (trans.type === 'sell') {
        if (purchased[key] > 0) {
          purchased[key] = purchased[key] - 1;
          if (purchased[key] === 0) delete purchased[key];
        }
        sold.push(trans);
      }
    });

    return {
      purchased: Object.entries(purchased).map(([key, count]) => {
        const [planName, planLabel, price] = key.split('-');
        return { planName, planLabel, price: Number(price), count };
      }),
      transactions: userTrans.sort((a, b) => b.timestamp - a.timestamp),
      totalInvested: userTrans.filter(t => t.type === 'buy').reduce((sum, t) => sum + t.price, 0),
      totalSold: userTrans.filter(t => t.type === 'sell').reduce((sum, t) => sum + t.price, 0),
    };
  };

  const createPaymentRequest = (request) => {
    setPaymentRequests((prev) => [...prev, request]);
    addNotification(
      request.userEmail,
      "Payment Submitted",
      `Your payment of Rs ${request.amount} for ${request.planName} is under review.`,
      "💳",
      "info"
    );
  };

  const approvePaymentRequest = (requestId) => {
    setPaymentRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId && req.status === "pending") {
          if (req.type === "deposit") {
            const userWalletKey = `wallet_${req.userEmail}`;
            const userWallet = Number(localStorage.getItem(userWalletKey) || "0");
            const newBalance = userWallet + req.amount;
            localStorage.setItem(userWalletKey, newBalance.toString());

            if (user && user.gmail === req.userEmail) {
              setWallet(newBalance);
            }

            addNotification(
              req.userEmail,
              "Deposit Approved! 💰",
              `Your deposit of Rs ${req.amount} has been added to your wallet.`,
              "✅",
              "success"
            );
          } else {
            addNotification(
              req.userEmail,
              "Payment Approved! 🎉",
              `Your ${req.planName} plan has been activated. Start completing daily tasks!`,
              "✅",
              "success"
            );
          }
          return { ...req, status: "approved", processedAt: Date.now() };
        }
        return req;
      })
    );
  };

  const rejectPaymentRequest = (requestId) => {
    setPaymentRequests((prev) =>
      prev.map((req) => {
        if (req.id === requestId && req.status === "pending") {
          addNotification(
            req.userEmail,
            "Payment Rejected",
            `Your payment for ${req.planName} was rejected. Please contact support.`,
            "❌",
            "error"
          );
          return { ...req, status: "rejected", processedAt: Date.now() };
        }
        return req;
      })
    );
  };

  const purchasePlanWithWallet = (plan) => {
    adjustWallet(-plan.price);
    const newReq = {
      id: Date.now().toString(),
      userEmail: user?.gmail,
      planId: plan.id,
      planName: plan.name,
      amount: plan.price,
      paymentMethod: "Wallet",
      status: "approved",
      createdAt: Date.now(),
      processedAt: Date.now(),
      type: "plan_purchase"
    };
    setPaymentRequests((prev) => [...prev, newReq]);
    addNotification(
      user?.gmail,
      "Plan Purchased! 🎉",
      `You successfully bought ${plan.name} using your wallet.`,
      "✅",
      "success"
    );
  };

  const authValue = {
    user,
    wallet,
    walletHistory,
    withdrawalRequests,
    transactions,
    notifications,
    paymentRequests,
    referralCode: REFERRAL_CODE,
    onAuthSuccess: handleLoginSignupSuccess,
    onLogout: handleLogout,
    adjustWallet,
    createWithdrawalRequest,
    approveWithdrawal,
    rejectWithdrawal,
    addTransaction,
    getUserTransactions,
    getUserPortfolio,
    addNotification,
    markNotificationRead,
    generateReferralCode,
    createPaymentRequest,
    approvePaymentRequest,
    rejectPaymentRequest,
    purchasePlanWithWallet,
  };

  return (
    <AuthContext.Provider value={authValue}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute user={user}>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminProtectedRoute user={user}>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="*"
          element={<Navigate to={user ? "/dashboard" : "/auth"} replace />}
        />
      </Routes>
    </AuthContext.Provider>
  );
}

function ProtectedRoute({ user, children }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!user) navigate("/auth", { replace: true });
  }, [user, navigate]);

  if (!user) return null;
  return children;
}

function AdminProtectedRoute({ user, children }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/auth", { replace: true });
    }
  }, [user, navigate]);

  if (!user || user.role !== "admin") return null;
  return children;
}

export default App;

