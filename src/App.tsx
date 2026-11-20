import React, { useState, useEffect } from "react";
import { 
  Lock, 
  Unlock, 
  ShieldAlert, 
  Cpu, 
  Database, 
  Eye, 
  FileText, 
  CheckCircle, 
  Search, 
  Trash2, 
  Key, 
  Info, 
  RefreshCw, 
  Layers, 
  PlusCircle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Sliders, 
  Users, 
  AlertCircle, 
  Calendar 
} from "lucide-react";
import { codebase, CodeFile } from "./codebase";

// Define simulated interface structures
interface SimUser {
  userId: string;
  name: string;
  pin: string; // Plaintext representation for simulator check
  isLocked: boolean;
  loginAttempts: number;
  role: "CUSTOMER" | "CLERK" | "TECHNICIAN" | "MANAGER";
  employeeId: string;
}

interface SimAccount {
  accountId: string;
  ownerUserId: string;
  accountType: "Savings" | "Checking";
  balance: number;
}

interface SimTransaction {
  timestamp: string;
  txId: string;
  accountId: string;
  type: string; // "DEPOSIT" | "WITHDRAWAL" | "ACCOUNT_CREATION" | "OVERRIDE" | "DELETE"
  amount: number;
  notes: string;
}

// Initial Simulated State Defaults 
const DEFAULT_USERS: SimUser[] = [
  { userId: "C001", name: "Alice Khan", pin: "1234", isLocked: false, loginAttempts: 0, role: "CUSTOMER", employeeId: "N/A" },
  { userId: "C002", name: "Bob Raza", pin: "5678", isLocked: false, loginAttempts: 0, role: "CUSTOMER", employeeId: "N/A" },
  { userId: "C003", name: "Carol Malik", pin: "9012", isLocked: true, loginAttempts: 3, role: "CUSTOMER", employeeId: "N/A" },
  { userId: "S001", name: "Hassan Ali", pin: "1111", isLocked: false, loginAttempts: 0, role: "CLERK", employeeId: "EMP01" },
  { userId: "S002", name: "Sara Noor", pin: "2222", isLocked: false, loginAttempts: 0, role: "TECHNICIAN", employeeId: "EMP02" },
  { userId: "S003", name: "Ahmed Siddiqui", pin: "3333", isLocked: false, loginAttempts: 0, role: "MANAGER", employeeId: "EMP03" }
];

const DEFAULT_ACCOUNTS: SimAccount[] = [
  { accountId: "ACC001", ownerUserId: "C001", accountType: "Savings", balance: 25000.00 },
  { accountId: "ACC002", ownerUserId: "C002", accountType: "Checking", balance: 7500.00 },
  { accountId: "ACC003", ownerUserId: "C003", accountType: "Savings", balance: 12000.00 }
];

const DEFAULT_TRANSACTIONS: SimTransaction[] = [
  { timestamp: "2026-06-03 09:12:00", txId: "TX1001", accountId: "ACC001", type: "DEPOSIT", amount: 5000.00, notes: "ATM Cash Deposit" },
  { timestamp: "2026-06-03 10:04:00", txId: "TX1002", accountId: "ACC002", type: "WITHDRAWAL", amount: 2000.00, notes: "Cash withdrawal" },
  { timestamp: "2026-06-03 10:15:00", txId: "TX1003", accountId: "ACC001", type: "WITHDRAWAL", amount: 1500.00, notes: "Cash withdrawal" }
];

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<"simulator" | "codebase" | "blueprints">("simulator");
  const [selectedFile, setSelectedFile] = useState<CodeFile>(codebase[0]);

  // Simulated Database State
  const [users, setUsers] = useState<SimUser[]>(() => {
    const saved = localStorage.getItem("atm_users");
    return saved ? JSON.parse(saved) : DEFAULT_USERS;
  });

  const [accounts, setAccounts] = useState<SimAccount[]>(() => {
    const saved = localStorage.getItem("atm_accounts");
    return saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<SimTransaction[]>(() => {
    const saved = localStorage.getItem("atm_transactions");
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [atmCash, setAtmCash] = useState<number>(() => {
    const saved = localStorage.getItem("atm_cash");
    return saved ? parseFloat(saved) : 120000.00;
  });

  const [atmRefillTime, setAtmRefillTime] = useState<string>(() => {
    return localStorage.getItem("atm_refill_time") || "2026-06-03 08:00:00";
  });

  const [atmLastRefillAmount, setAtmLastRefillAmount] = useState<number>(() => {
    const saved = localStorage.getItem("atm_last_refill_amount");
    return saved ? parseFloat(saved) : 50000;
  });

  const [atmTxSinceRefill, setAtmTxSinceRefill] = useState<number>(() => {
    const saved = localStorage.getItem("atm_tx_count");
    return saved ? parseInt(saved, 10) : 0;
  });

  // Active Session State
  const [loggedUser, setLoggedUser] = useState<SimUser | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [sessionSuccess, setSessionSuccess] = useState<string | null>(null);

  // Form states
  const [loginId, setLoginId] = useState("");
  const [loginPin, setLoginPin] = useState("");

  // Customer view sub-action tabs
  const [customerSubTab, setCustomerSubTab] = useState<"dashboard" | "deposit" | "withdraw" | "history" | "changepin">("dashboard");
  const [customerBalanceCheckVisible, setCustomerBalanceCheckVisible] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositNote, setDepositNote] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [oldPin, setOldPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmNewPinState, setConfirmNewPinState] = useState("");

  // Clerk state
  const [clerkSearchId, setClerkSearchId] = useState("");
  const [clerkSearchResult, setClerkSearchResult] = useState<SimUser | null>(null);
  const [clerkSessionLogs, setClerkSessionLogs] = useState<string[]>([]);

  // Tech state
  const [techRefillVal, setTechRefillVal] = useState("");

  // Manager state
  const [managerSubTab, setManagerSubTab] = useState<"directory" | "provision" | "override" | "delete" | "audit">("directory");
  const [managerSortField, setManagerSortField] = useState<"name" | "balance">("name");
  const [managerSortAsc, setManagerSortAsc] = useState(true);
  const [managerFilterType, setManagerFilterType] = useState("ALL");

  // Manager Provision Form
  const [provName, setProvName] = useState("");
  const [provUserId, setProvUserId] = useState("");
  const [provPin, setProvPin] = useState("");
  const [provInitBalance, setProvInitBalance] = useState("");
  const [provAccType, setProvAccType] = useState<"Savings" | "Checking">("Savings");

  // Manager Override form
  const [overrideSelectId, setOverrideSelectId] = useState("");
  const [overrideNewPin, setOverrideNewPin] = useState("");
  const [overrideLockStatus, setOverrideLockStatus] = useState("false");

  // Manager Deletion form
  const [deleteSelectId, setDeleteSelectId] = useState("");
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);

  // Save states securely to LocalStorage
  useEffect(() => {
    localStorage.setItem("atm_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("atm_accounts", JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem("atm_transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("atm_cash", atmCash.toString());
  }, [atmCash]);

  useEffect(() => {
    localStorage.setItem("atm_refill_time", atmRefillTime);
  }, [atmRefillTime]);

  useEffect(() => {
    localStorage.setItem("atm_last_refill_amount", atmLastRefillAmount.toString());
  }, [atmLastRefillAmount]);

  useEffect(() => {
    localStorage.setItem("atm_tx_count", atmTxSinceRefill.toString());
  }, [atmTxSinceRefill]);

  // Helper date function
  const getFormattedDateTime = () => {
    const now = new Date();
    const lz = (n: number) => (n < 10 ? "0" + n : n);
    return `${now.getFullYear()}-${lz(now.getMonth() + 1)}-${lz(now.getDate())} ${lz(now.getHours())}:${lz(now.getMinutes())}:${lz(now.getSeconds())}`;
  };

  // Helper flash handlers
  const triggerFlash = (msg: string, isError: boolean) => {
    if (isError) {
      setSessionError(msg);
      setSessionSuccess(null);
    } else {
      setSessionSuccess(msg);
      setSessionError(null);
    }
    setTimeout(() => {
      setSessionError(null);
      setSessionSuccess(null);
    }, 4000);
  };

  // Login handler mimicking LoginServlet
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setSessionError(null);

    const matchUser = users.find(u => u.userId.trim().toLowerCase() === loginId.trim().toLowerCase());
    
    if (!matchUser) {
      triggerFlash("Authentication Failure: User Card ID not found.", true);
      return;
    }

    if (matchUser.isLocked) {
      triggerFlash("LOCKED: Card strikes exceeded. Please seek Clerk assistance.", true);
      return;
    }

    if (matchUser.pin === loginPin) {
      // Clear login strikes
      const updated = users.map(u => u.userId === matchUser.userId ? { ...u, loginAttempts: 0 } : u);
      setUsers(updated);
      setLoggedUser(matchUser);
      setLoginPin("");
      triggerFlash(`Access Granted. Authenticated role: ${matchUser.role}`, false);
      
      // Default views
      if (matchUser.role === "CUSTOMER") {
        setCustomerSubTab("dashboard");
      } else if (matchUser.role === "MANAGER") {
        setManagerSubTab("directory");
      }
    } else {
      // Wrong PIN strike tracking
      if (matchUser.role === "CUSTOMER") {
        const attempts = matchUser.loginAttempts + 1;
        let isLockedNow = matchUser.isLocked;
        if (attempts >= 3) {
          isLockedNow = true;
          triggerFlash("Three strike security rule violated! CARD LOCKED.", true);
        } else {
          triggerFlash(`Invalid Secure PIN. Strikes remaining: ${3 - attempts}`, true);
        }

        const updated = users.map(u => 
          u.userId === matchUser.userId ? { ...u, loginAttempts: attempts, isLocked: isLockedNow } : u
        );
        setUsers(updated);
      } else {
        triggerFlash("Invalid Staff Authorization credentials.", true);
      }
    }
  };

  const handleLogout = () => {
    setLoggedUser(null);
    setCustomerSubTab("dashboard");
    setCustomerBalanceCheckVisible(false);
    setClerkSearchResult(null);
    setClerkSearchId("");
    triggerFlash("Session destroyed securely.", false);
  };

  // Customer: Handle Cash Deposit
  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseFloat(depositAmount);
    if (isNaN(cleanAmount) || cleanAmount <= 0) {
      triggerFlash("Please enter a valid positive numeric ledger amount.", true);
      return;
    }

    if (!loggedUser) return;

    // Load account
    const myAccIndex = accounts.findIndex(a => a.ownerUserId === loggedUser.userId);
    if (myAccIndex === -1) {
      triggerFlash("Errors: No active checking/savings ledger account linked.", true);
      return;
    }

    const linkedAcc = accounts[myAccIndex];
    const newBalance = linkedAcc.balance + cleanAmount;
    
    // Update Accounts state
    const updatedAccs = [...accounts];
    updatedAccs[myAccIndex] = { ...linkedAcc, balance: newBalance };
    setAccounts(updatedAccs);

    // Append transaction log
    const newTx: SimTransaction = {
      timestamp: getFormattedDateTime(),
      txId: "TX" + (1000 + transactions.length + 1),
      accountId: linkedAcc.accountId,
      type: "DEPOSIT",
      amount: cleanAmount,
      notes: depositNote.trim() || "Standard ATM Cash Deposit"
    };

    setTransactions([...transactions, newTx]);
    
    // Increment hardware stat
    setAtmTxSinceRefill(atmTxSinceRefill + 1);

    triggerFlash(`PKR ${cleanAmount.toLocaleString()} deposited successfully. New ledger balance: PKR ${newBalance.toLocaleString()}`, false);
    
    // Reset forms
    setDepositAmount("");
    setDepositNote("");
    setCustomerSubTab("dashboard");
  };

  // Customer: Handle Cash Withdrawal
  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAmount = parseFloat(withdrawAmount);
    if (isNaN(cleanAmount) || cleanAmount <= 0) {
      triggerFlash("Please enter a valid numeric withdrawal amount.", true);
      return;
    }

    if (!loggedUser) return;

    // Account validation
    const myAccIndex = accounts.findIndex(a => a.ownerUserId === loggedUser.userId);
    if (myAccIndex === -1) {
      triggerFlash("Error: No savings account associated in state records.", true);
      return;
    }

    const linkedAcc = accounts[myAccIndex];

    if (cleanAmount > linkedAcc.balance) {
      triggerFlash("Access Failed: Mismatch limits. Insufficient balance details.", true);
      return;
    }

    // Cash hardware reservoir validation
    if (cleanAmount > atmCash) {
      triggerFlash("ATM Alert: Hardware ATM vault capacity exceeded. Please seek tech support.", true);
      return;
    }

    // Update balances
    const newBalance = linkedAcc.balance - cleanAmount;
    const updatedAccs = [...accounts];
    updatedAccs[myAccIndex] = { ...linkedAcc, balance: newBalance };
    setAccounts(updatedAccs);

    // Deduct physical machine cash limits
    setAtmCash(atmCash - cleanAmount);
    setAtmTxSinceRefill(atmTxSinceRefill + 1);

    // Transaction append
    const newTx: SimTransaction = {
      timestamp: getFormattedDateTime(),
      txId: "TX" + (1000 + transactions.length + 1),
      accountId: linkedAcc.accountId,
      type: "WITHDRAWAL",
      amount: cleanAmount,
      notes: "Cash withdrawal"
    };

    setTransactions([...transactions, newTx]);

    triggerFlash(`PKR ${cleanAmount.toLocaleString()} withdrawn. Remaining ledger: PKR ${newBalance.toLocaleString()}`, false);
    setWithdrawAmount("");
    setCustomerSubTab("dashboard");
  };

  // Customer: Change PIN
  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loggedUser) return;

    if (oldPin !== loggedUser.pin) {
      triggerFlash("Invalid Current PIN key check.", true);
      return;
    }

    if (newPin.length < 4 || newPin.length > 6 || !/^\d+$/.test(newPin)) {
      triggerFlash("PIN must be 4 to 6 physical numeric digits.", true);
      return;
    }

    if (newPin !== confirmNewPinState) {
      triggerFlash("New matching keys do not align.", true);
      return;
    }

    // Update PIN in users state
    const updated = users.map(u => u.userId === loggedUser.userId ? { ...u, pin: newPin } : u);
    setUsers(updated);
    
    // Update logged state
    setLoggedUser({ ...loggedUser, pin: newPin });

    triggerFlash("Secure PIN changed successfully.", false);
    setOldPin("");
    setNewPin("");
    setConfirmNewPinState("");
    setCustomerSubTab("dashboard");
  };

  // Clerk S001: Search
  const handleClerkSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = users.find(u => u.userId.trim().toLowerCase() === clerkSearchId.trim().toLowerCase());
    if (found && found.role === "CUSTOMER") {
      setClerkSearchResult(found);
    } else {
      setClerkSearchResult(null);
      triggerFlash("No retail Customer found matching that User ID.", true);
    }
  };

  // Clerk S001: Unlock
  const handleClerkUnlock = (targetId: string) => {
    const updated = users.map(u => u.userId === targetId ? { ...u, isLocked: false, loginAttempts: 0 } : u);
    setUsers(updated);
    
    // Log action to clerk list
    const msg = `Unlocked Customer account ${targetId}`;
    setClerkSessionLogs([getFormattedDateTime() + ": " + msg, ...clerkSessionLogs]);

    if (clerkSearchResult && clerkSearchResult.userId === targetId) {
      setClerkSearchResult({ ...clerkSearchResult, isLocked: false, loginAttempts: 0 });
    }
    triggerFlash(`Customer ${targetId} cards unlocked successfully.`, false);
  };

  // Clerk S001: Reset attempts
  const handleClerkResetAttempts = (targetId: string) => {
    const updated = users.map(u => u.userId === targetId ? { ...u, loginAttempts: 0 } : u);
    setUsers(updated);

    const msg = `Reset fails limit strikes counter for ${targetId}`;
    setClerkSessionLogs([getFormattedDateTime() + ": " + msg, ...clerkSessionLogs]);

    triggerFlash(`Lock-failed attempts cleared back to 0 for Customer ${targetId}`, false);
  };

  // Tech S002: Refill Atm physical cash count
  const handleTechRefill = (e: React.FormEvent) => {
    e.preventDefault();
    const addition = parseFloat(techRefillVal);
    if (isNaN(addition) || addition < 1000) {
      triggerFlash("Minimum hardware vault refill must be PKR 1,000", true);
      return;
    }

    setAtmCash(atmCash + addition);
    setAtmRefillTime(getFormattedDateTime());
    setAtmLastRefillAmount(addition);
    setAtmTxSinceRefill(0);
    setTechRefillVal("");
    
    // Log in temporary tech session
    sessionStorage.setItem("techLogs", `Added PKR ${addition.toLocaleString()} at ${getFormattedDateTime()}`);

    triggerFlash(`Hardware Vault successfully incremented by PKR ${addition.toLocaleString()}`, false);
  };

  // Manager S003: Provision dynamic user accounts
  const handleManagerProvision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!provUserId || !provName || !provPin || !provInitBalance) {
      triggerFlash("All fields required for customer account provisioning.", true);
      return;
    }

    const checkExist = users.find(u => u.userId.toLowerCase() === provUserId.toLowerCase());
    if (checkExist) {
      triggerFlash(`Primary constraints blocked: Card/User ID ${provUserId} already active.`, true);
      return;
    }

    const cleanBalance = parseFloat(provInitBalance);
    if (isNaN(cleanBalance) || cleanBalance < 0) {
      triggerFlash("Initial balance must be zero or a positive amount.", true);
      return;
    }

    // 1. Create simulated user
    const newUser: SimUser = {
      userId: provUserId.toUpperCase().trim(),
      name: provName.trim(),
      pin: provPin.trim(),
      isLocked: false,
      loginAttempts: 0,
      role: "CUSTOMER",
      employeeId: "N/A"
    };

    // 2. Create simulated checking/savings ledger account
    const newAcc: SimAccount = {
      accountId: "ACC" + (100 + accounts.length + 1),
      ownerUserId: provUserId.toUpperCase().trim(),
      accountType: provAccType,
      balance: cleanBalance
    };

    setUsers([...users, newUser]);
    setAccounts([...accounts, newAcc]);

    // 3. Log dynamic creation history
    const txLog: SimTransaction = {
      timestamp: getFormattedDateTime(),
      txId: "TX" + (1000 + transactions.length + 1),
      accountId: newAcc.accountId,
      type: "ACCOUNT_CREATION",
      amount: cleanBalance,
      notes: `Executive Provisioning of ${provAccType} Account for ${provName}`
    };

    setTransactions([...transactions, txLog]);

    triggerFlash(`Customer Account custom C_${provUserId} provisioned successfully in memory flat database!`, false);
    
    // Clear forms
    setProvName("");
    setProvUserId("");
    setProvPin("");
    setProvInitBalance("");
    setManagerSubTab("directory");
  };

  // Manager: Executive Override Form
  const handleManagerOverride = (e: React.FormEvent) => {
    e.preventDefault();
    if (!overrideSelectId) {
      triggerFlash("Please select a target Customer profile.", true);
      return;
    }

    const isLockedState = overrideLockStatus === "true";
    const updatedUsers = users.map(u => {
      if (u.userId === overrideSelectId) {
        return {
          ...u,
          pin: overrideNewPin.trim() ? overrideNewPin.trim() : u.pin,
          isLocked: isLockedState,
          loginAttempts: isLockedState ? 3 : 0
        };
      }
      return u;
    });

    setUsers(updatedUsers);

    const log: SimTransaction = {
      timestamp: getFormattedDateTime(),
      txId: "TX" + (1000 + transactions.length + 1),
      accountId: accounts.find(a => a.ownerUserId === overrideSelectId)?.accountId || "N/A",
      type: "OVERRIDE",
      amount: 0,
      notes: `Security Override: Locks overridden to ${isLockedState ? "LOCKED" : "ACTIVE"}${overrideNewPin.trim() ? " (PIN Updated)" : ""}`
    };

    setTransactions([...transactions, log]);
    triggerFlash(`Administrative override parameters applied onto account ${overrideSelectId}`, false);
    
    // Clear forms
    setOverrideSelectId("");
    setOverrideNewPin("");
    setManagerSubTab("directory");
  };

  // Manager: Removal and expunging 
  const handleManagerDelete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteSelectId) {
      triggerFlash("Please specify a Customer profile to delete.", true);
      return;
    }

    if (!deleteConfirmed) {
      triggerFlash("Authorization required: Please check the checkbox to confirm permanent deletion.", true);
      return;
    }

    // Filter out users and accounts
    const linkedAcc = accounts.find(a => a.ownerUserId === deleteSelectId);
    
    setUsers(users.filter(u => u.userId !== deleteSelectId));
    setAccounts(accounts.filter(a => a.ownerUserId !== deleteSelectId));

    const log: SimTransaction = {
      timestamp: getFormattedDateTime(),
      txId: "TX" + (1000 + transactions.length + 1),
      accountId: linkedAcc?.accountId || "N/A",
      type: "DELETE",
      amount: linkedAcc?.balance || 0,
      notes: `Permanently expelled Customer dossier: User ID [${deleteSelectId}], expunged balance: PKR ${linkedAcc ? linkedAcc.balance.toLocaleString() : "0"}`
    };

    setTransactions([...transactions, log]);
    triggerFlash(`Account dossier ${deleteSelectId} exterminated forever from simulated flat CSV files.`, false);
    setDeleteSelectId("");
    setDeleteConfirmed(false);
    setManagerSubTab("directory");
  };

  // Sort function for manager list
  const getSortedAccounts = () => {
    const combined = users.filter(u => u.role === "CUSTOMER").map(cust => {
      const acc = accounts.find(a => a.ownerUserId === cust.userId);
      return {
        ...cust,
        accountId: acc?.accountId || "Unknown",
        accountType: acc?.accountType || "Savings",
        balance: acc?.balance || 0
      };
    });

    return combined.sort((a, b) => {
      if (managerSortField === "name") {
        return managerSortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name);
      } else {
        return managerSortAsc ? a.balance - b.balance : b.balance - a.balance;
      }
    });
  };

  // Download simulation ledger TXT file
  const triggerHistoryTxtDownload = () => {
    if (!loggedUser) return;
    const linkedAcc = accounts.find(a => a.ownerUserId === loggedUser.userId);
    if (!linkedAcc) return;

    const myTxs = transactions.filter(t => t.accountId === linkedAcc.accountId);
    
    let content = `====================================================\n`;
    content += `        JAVABANK ATM CUSTOMER TRANSACTION LEDGER\n`;
    content += `====================================================\n`;
    content += `Customer Name:   ${loggedUser.name}\n`;
    content += `Card Card ID:    ${loggedUser.userId}\n`;
    content += `Account Number:  ${linkedAcc.accountId} (${linkedAcc.accountType})\n`;
    content += `Ledger Balance:  PKR ${linkedAcc.balance.toLocaleString()}\n`;
    content += `Timestamp:       ${getFormattedDateTime()}\n`;
    content += `----------------------------------------------------\n\n`;
    content += `DATE         TX_ID     TYPE         AMOUNT        MEMO\n`;
    
    myTxs.forEach(t => {
      content += `${t.timestamp.split(" ")[0]}  ${t.txId}    ${t.type.padEnd(12)} PKR ${String(t.amount.toLocaleString()).padEnd(10)}  ${t.notes}\n`;
    });
    
    content += `\n=================== END OF LEDGER ==================`;

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `JavaBank_Ledger_${loggedUser.userId}.txt`;
    link.click();
  };

  // Reset demo databases
  const handleResetDemoData = () => {
    localStorage.removeItem("atm_users");
    localStorage.removeItem("atm_accounts");
    localStorage.removeItem("atm_transactions");
    localStorage.removeItem("atm_cash");
    localStorage.removeItem("atm_refill_time");
    localStorage.removeItem("atm_last_refill_amount");
    localStorage.removeItem("atm_tx_count");
    
    setUsers(DEFAULT_USERS);
    setAccounts(DEFAULT_ACCOUNTS);
    setTransactions(DEFAULT_TRANSACTIONS);
    setAtmCash(120000.00);
    setAtmRefillTime("2026-06-03 08:00:00");
    setAtmLastRefillAmount(50000.00);
    setAtmTxSinceRefill(0);
    setLoggedUser(null);
    
    triggerFlash("Simulated flat files formatted to defaults.", false);
  };

  // Load tech actions sessionStorage on load
  const lastTechLog = sessionStorage.getItem("techLogs");

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col antialiased">
      
      {/* Top Professional Header Bar */}
      <header className="bg-[#1a2a4a] text-white px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shrink-0 shadow-md relative z-20 border-b border-[#111c32]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl italic text-white shadow-sm shrink-0">JB</div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight uppercase flex items-center gap-2">
              JavaBank ATM System <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">Academic Workspace</span>
            </h1>
            <p className="text-xs text-slate-350 mt-0.5 opacity-80 leading-none">
              Robust JSP/Servlet Flat-File Architecture Simulation System
            </p>
          </div>
        </div>

        {/* Global Stats */}
        <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs text-slate-300">
          <div className="bg-[#111c32] border border-[#233860] px-3 py-1.5 rounded-md flex items-center gap-2 shadow-inner">
            <Database className="w-3.5 h-3.5 text-blue-400" />
            <span>Files DB: <strong className="text-white">CSV Flat files</strong></span>
          </div>
          <div className="bg-[#111c32] border border-[#233860] px-3 py-1.5 rounded-md flex items-center gap-2 shadow-inner">
            <Cpu className="w-3.5 h-3.5 text-purple-300" />
            <span>Server: <strong className="text-white">Tomcat Core</strong></span>
          </div>
          <div className="bg-[#111c32] border border-[#233860] px-3 py-1.5 rounded-md flex items-center gap-2 shadow-inner">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono">Time: <strong className="text-white">2026-06-03</strong></span>
          </div>
          <button 
            onClick={handleResetDemoData}
            title="Redeploy initial pre-loaded datasets"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-md transition-all flex items-center gap-1.5 cursor-pointer shadow-sm text-xs"
          >
            <RefreshCw className="w-3 h-3 text-white" />
            <span>Re-Populate CSV</span>
          </button>
        </div>
      </header>

      {/* Main Tab Switchers Navigation Grid */}
      <nav className="bg-white border-b border-slate-200 px-8 py-3 flex gap-2 relative z-10 shadow-sm shrink-0">
        <button
          onClick={() => setActiveTab("simulator")}
          className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "simulator"
              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>Interactive ATM Live Simulator</span>
        </button>
        <button
          onClick={() => setActiveTab("codebase")}
          className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "codebase"
              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Browse Java Code & JSP Source</span>
        </button>
        <button
          onClick={() => setActiveTab("blueprints")}
          className={`px-4 py-2 rounded-md text-xs font-semibold tracking-wide transition uppercase flex items-center gap-2 cursor-pointer ${
            activeTab === "blueprints"
              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Academic OOP Mapping Matrix</span>
        </button>
      </nav>

      {/* Active Area Workspace */}
      <main className="flex-1 min-h-0 bg-slate-50 overflow-y-auto">

        {/* 1. SIMULATOR WORKSPACE */}
        {activeTab === "simulator" && (
          <div className="p-8 max-w-7xl mx-auto space-y-6">
            
            {/* Session Alert Banner */}
            {(sessionError || sessionSuccess) && (
              <div 
                className={`py-3.5 px-5 rounded-xl border flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-4 duration-300 text-sm ${
                  sessionError 
                    ? "bg-red-50 border-red-200 text-red-800" 
                    : "bg-green-50 border-green-200 text-green-850"
                }`}
              >
                {sessionError ? (
                  <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-650 shrink-0" />
                )}
                <span className="text-sm font-medium">{sessionError || sessionSuccess}</span>
              </div>
            )}

            {/* UNAUTHENTICATED - LOGIN BOX TERMINAL */}
            {!loggedUser ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto py-8 w-full animate-in fade-in duration-300">
                
                {/* Academic Credits Column */}
                <div className="lg:col-span-6 flex flex-col justify-center bg-white border border-slate-200 rounded-2xl p-6 shadow-sm shadow-slate-100/30">
                  <div className="space-y-6">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full uppercase tracking-wider border border-blue-100 inline-block">
                      Academic Presentation
                    </span>
                    
                    <div>
                      <h2 id="made-by-heading" className="text-xl font-bold text-slate-900 tracking-tight mb-4 select-none">
                        Made by:
                      </h2>
                      
                      <div className="space-y-3">
                        {[
                          "Aman Mushtaq"
                        ].map((name, i) => (
                          <div key={i} id={`developer-card-${i}`} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-100 rounded-xl">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            <span className="font-semibold text-slate-800 text-sm">{name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Card Input Box Column */}
                <div className="lg:col-span-6">
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-lg p-6 relative shadow-slate-100/50 text-slate-800 h-full flex flex-col justify-between">
                    <div>
                      <div className="absolute top-2 right-3 inline-flex gap-1.5 items-center px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px] uppercase font-mono font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Catalina Online
                      </div>

                      <div className="text-center mb-6 pt-2">
                        <span className="text-3xl">🏦</span>
                        <h3 className="text-lg font-bold text-slate-900 mt-2">JavaBank Secure Terminal</h3>
                        <p className="text-xs text-slate-500 mt-1">Provide credentials or select a fast-login preset below</p>
                      </div>

                      <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                            Card ID / Employee Username
                          </label>
                          <input 
                            type="text" 
                            value={loginId} 
                            onChange={(e) => setLoginId(e.target.value)} 
                            placeholder="e.g. C001, S001" 
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                            Secure ATM PIN
                          </label>
                          <input 
                            type="password" 
                            value={loginPin} 
                            onChange={(e) => setLoginPin(e.target.value)} 
                            placeholder="Enter PIN key" 
                            maxLength={6}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono tracking-widest text-center"
                            required
                          />
                        </div>

                        <button 
                          type="submit" 
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-lg shadow-sm transition-all cursor-pointer text-sm"
                        >
                          Proceed Securely &rarr;
                        </button>
                      </form>
                    </div>

                    {/* Pre-Loaded Quick Logins selector */}
                    <div className="mt-6 pt-5 border-t border-slate-100">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-center font-mono">
                        Academics Demo Credentials
                      </p>
                      
                      {/* Customers Section */}
                      <div className="space-y-2 mb-4">
                        <span className="text-[9px] uppercase font-bold text-blue-600 tracking-wider block font-mono">👥 Customers (3 Profiles)</span>
                        <div className="grid grid-cols-3 gap-1.5 text-xs">
                          <button 
                            onClick={() => { setLoginId("C001"); setLoginPin("1234"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-blue-400"
                            title="Alice Khan - Customer"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight">Alice Khan</span>
                            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">C001 / 1234</span>
                          </button>
                          <button 
                            onClick={() => { setLoginId("C002"); setLoginPin("5678"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-blue-400"
                            title="Bob Raza - Customer"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight">Bob Raza</span>
                            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">C002 / 5678</span>
                          </button>
                          <button 
                            onClick={() => { setLoginId("C003"); setLoginPin("9012"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-red-400"
                            title="Carol Malik - Customer (Locked)"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight text-red-650">Carol Malik</span>
                            <span className="text-[8px] text-red-550 mt-0.5 font-mono">C003 / 9012</span>
                          </button>
                        </div>
                      </div>

                      {/* Banking Staff Section */}
                      <div className="space-y-2 font-sans">
                        <span className="text-[9px] uppercase font-bold text-amber-600 tracking-wider block font-mono">👔 Banking Staff (3 Roles)</span>
                        <div className="grid grid-cols-3 gap-1.5 text-xs">
                          <button 
                            onClick={() => { setLoginId("S001"); setLoginPin("1111"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-amber-500"
                            title="Hassan Ali - Staff Clerk"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight">Hassan (Clerk)</span>
                            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">S001 / 1111</span>
                          </button>
                          <button 
                            onClick={() => { setLoginId("S002"); setLoginPin("2222"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-purple-500"
                            title="Sara Noor - Staff Technician"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight">Sara (Tech)</span>
                            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">S002 / 2222</span>
                          </button>
                          <button 
                            onClick={() => { setLoginId("S003"); setLoginPin("3333"); }}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition flex flex-col rounded-lg cursor-pointer hover:border-emerald-500"
                            title="Ahmed Siddiqui - Staff Manager"
                          >
                            <span className="font-semibold text-slate-800 truncate text-[10px] leading-tight">Ahmed (Mgr)</span>
                            <span className="text-[8px] text-slate-500 mt-0.5 font-mono">S003 / 3333</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            ) : (
              
              /* AUTHENTICATED SESSION DASHBOARDS */
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden animate-in zoom-in-95 duration-200 text-slate-800 shadow-slate-100/50">
                
                {/* Session Header controls */}
                <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-red-50 text-red-700 border border-red-200 rounded text-[10px] font-mono font-bold tracking-widest uppercase">
                      ACTIVE SESSION
                    </span>
                    <p className="text-slate-700 font-medium text-sm">
                      Role Verification: <strong className="text-blue-600 font-bold">{loggedUser.role}</strong>
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs">
                      <p className="text-slate-800 font-semibold">{loggedUser.name}</p>
                      <p className="text-slate-500 font-mono mt-0.5">Card ID: {loggedUser.userId}</p>
                    </div>
                    <button 
                      onClick={handleLogout}
                      className="bg-red-55 hover:bg-red-100 text-red-600 border border-red-200 px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Safe Exit Logout
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  
                  {/* POSITION 1: CUSTOMER SCREEN CONTROLS */}
                  {loggedUser.role === "CUSTOMER" && (
                    <div className="space-y-6">
                      
                      {/* Sub-navigation tabs for customer */}
                      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                        <button
                          onClick={() => { setCustomerSubTab("dashboard"); setCustomerBalanceCheckVisible(false); }}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            customerSubTab === "dashboard"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          🌐 Landing Dashboard
                        </button>
                        <button
                          onClick={() => { setCustomerSubTab("deposit"); setCustomerBalanceCheckVisible(false); }}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            customerSubTab === "deposit"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          💵 Deposit Cash
                        </button>
                        <button
                          onClick={() => { setCustomerSubTab("withdraw"); setCustomerBalanceCheckVisible(false); }}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            customerSubTab === "withdraw"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          💸 Withdraw Cash
                        </button>
                        <button
                          onClick={() => { setCustomerSubTab("history"); setCustomerBalanceCheckVisible(false); }}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            customerSubTab === "history"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          📋 Ledger History Log
                        </button>
                        <button
                          onClick={() => { setCustomerSubTab("changepin"); setCustomerBalanceCheckVisible(false); }}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            customerSubTab === "changepin"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          🔑 Update secure pin
                        </button>
                      </div>

                      {/* CLIENT VIEWS RENDER ACTIONS */}
                      {customerSubTab === "dashboard" && (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            
                            {/* Account metadata card */}
                            {(() => {
                              const acc = accounts.find(a => a.ownerUserId === loggedUser.userId);
                              if (!acc) return null;
                              return (
                                <>
                                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm shadow-slate-100/30">
                                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Account Number</p>
                                    <p className="text-lg font-bold text-slate-900 mt-1 font-mono">{acc.accountId}</p>
                                  </div>
                                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-sm shadow-slate-100/30">
                                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Product Core Type</p>
                                    <p className="text-lg font-bold text-emerald-700 mt-1">{acc.accountType} Ledger</p>
                                  </div>
                                  <button 
                                    onClick={() => setCustomerBalanceCheckVisible(!customerBalanceCheckVisible)}
                                    className="bg-slate-50 border hover:bg-slate-100 border-slate-200 hover:border-slate-300 rounded-xl p-5 transition text-left cursor-pointer group flex flex-col justify-between shadow-sm"
                                  >
                                    <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider flex items-center justify-between">
                                      <span>Check Balance Enquiry</span>
                                      <span className="text-[10px] text-blue-600 hover:underline">Toggle Visibility</span>
                                    </p>
                                    <p className="text-xl font-bold mt-2 font-mono text-slate-900">
                                      {customerBalanceCheckVisible ? `PKR ${acc.balance.toLocaleString()}` : "•••••••••••"}
                                    </p>
                                  </button>
                                </>
                              );
                            })()}
                          </div>

                          {/* Trigger check balance view explicitly as required */}
                          {customerBalanceCheckVisible && (
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-center items-center text-center space-y-2 animate-in fade-in zoom-in-95 duration-150 shadow-slate-100/35">
                              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Inquiry Ledger Output</span>
                              <p className="text-4xl font-light text-slate-900 tracking-tight font-mono">
                                PKR {accounts.find(a => a.ownerUserId === loggedUser.userId)?.balance.toLocaleString()}
                              </p>
                              <p className="text-xs text-emerald-600 font-medium">
                                Active Sync &bull; Secure Savings Ledger (Catalina-Protected)
                              </p>
                            </div>
                          )}

                          {/* Quick Summary list of last 5 customer transactions */}
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm shadow-slate-150/30">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
                              Recent Dynamic Transactions Summary
                            </h4>
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs text-left">
                                <thead>
                                  <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                                    <th className="pb-3.5">Timestamp Date</th>
                                    <th className="pb-3.5">TX ID</th>
                                    <th className="pb-3.5">Cash Action</th>
                                    <th className="pb-3.5 text-right">Amount (PKR)</th>
                                    <th className="pb-3.5 pl-4">Audit Reference Notes</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(() => {
                                    const acc = accounts.find(a => a.ownerUserId === loggedUser.userId);
                                    if (!acc) return null;
                                    const myTxs = transactions.filter(t => t.accountId === acc.accountId);
                                    if (myTxs.length === 0) {
                                      return (
                                        <tr>
                                          <td colSpan={5} className="py-4 text-center text-slate-500 italic">No transactions processed in files ledger.</td>
                                        </tr>
                                      );
                                    }
                                    return myTxs.slice(-5).reverse().map((t, i) => (
                                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 last:border-none text-slate-600">
                                        <td className="py-3 font-mono">{t.timestamp}</td>
                                        <td className="py-3 font-mono">{t.txId}</td>
                                        <td className="py-3">
                                          <span className={`px-2 py-1 rounded bg-slate-50 text-[10px] font-bold border ${
                                            t.type === "DEPOSIT" ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                                          }`}>
                                            {t.type}
                                          </span>
                                        </td>
                                        <td className="py-3 font-mono text-right font-medium text-slate-900">
                                          PKR {t.amount.toLocaleString()}
                                        </td>
                                        <td className="py-3 pl-4 text-slate-550 italic">{t.notes}</td>
                                      </tr>
                                    ));
                                  })()}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* DEPOSIT COMPONENT */}
                      {customerSubTab === "deposit" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto shadow-sm shadow-slate-100/50">
                          <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-wide">
                            <ArrowUpRight className="w-5 h-5 text-emerald-600" />
                            <span>Deposit Cash Reservoir</span>
                          </h4>
                          
                          <form onSubmit={handleDeposit} className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Add Amount (PKR)
                              </label>
                              <input 
                                type="number" 
                                min="1"
                                placeholder="Enter positive numeric deposit"
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono"
                                required
                              />
                              <p className="text-[10px] text-slate-400 mt-1">Minimum allowed deposit value is PKR 1.</p>
                            </div>
                            
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Optional Note / Memo reference
                              </label>
                              <input 
                                type="text" 
                                placeholder="e.g. Salary, Pocket money"
                                value={depositNote}
                                onChange={(e) => setDepositNote(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
                              />
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-xs shadow-xs cursor-pointer uppercase tracking-wider"
                            >
                              Execute Deposit Operation
                            </button>
                          </form>
                        </div>
                      )}

                      {/* WITHDRAW COMPONENT */}
                      {customerSubTab === "withdraw" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto shadow-sm shadow-slate-100/50">
                          <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-wide">
                            <ArrowDownLeft className="w-5 h-5 text-red-600" />
                            <span>Withdraw Cash Reserve</span>
                          </h4>
                          
                          {/* Hardware limits badge */}
                          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4 flex justify-between items-center text-xs">
                            <span className="text-slate-550 font-medium">Your Account Ledger Balance:</span>
                            <strong className="text-blue-600 font-bold font-mono">
                              PKR {accounts.find(a => a.ownerUserId === loggedUser.userId)?.balance.toLocaleString() || "0"}
                            </strong>
                          </div>

                          <form onSubmit={handleWithdraw} className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Withdrawal Value (PKR)
                              </label>
                              <input 
                                type="number" 
                                min="1"
                                placeholder="Enter withdrawal value"
                                value={withdrawAmount}
                                onChange={(e) => setWithdrawAmount(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono"
                                required
                              />
                              <p className="text-[10px] text-slate-400 mt-1">Withdrawals exceeding PKR 10,000 spawn security confirmation checks.</p>
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-xs shadow-xs cursor-pointer uppercase tracking-wider"
                            >
                              Dispatch Cash Reserves
                            </button>
                          </form>
                        </div>
                      )}

                      {/* DETAILED HISTORY LEDGER COMPONENT */}
                      {customerSubTab === "history" && (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center">
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Full Transaction Logs (Last 20)</h4>
                            <button
                              onClick={triggerHistoryTxtDownload}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-750 font-semibold text-xs px-3.5 py-2 rounded-lg shadow-sm cursor-pointer flex items-center gap-1.5 transition"
                            >
                              <span className="text-sm">📥</span> Download PDF/TXT Statement
                            </button>
                          </div>

                          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                            <table className="w-full text-xs text-left border-collapse">
                              <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                                  <th className="p-4">DateTime Stamp</th>
                                  <th className="p-4">TX Log Code</th>
                                  <th className="p-4">Operation Typology</th>
                                  <th className="p-4 text-right">Amount (PKR)</th>
                                  <th className="p-4 pl-6">Audit Notes Memo</th>
                                </tr>
                              </thead>
                              <tbody>
                                {(() => {
                                  const acc = accounts.find(a => a.ownerUserId === loggedUser.userId);
                                  if (!acc) return null;
                                  const listTxs = transactions.filter(t => t.accountId === acc.accountId);
                                  if (listTxs.length === 0) {
                                    return (
                                      <tr>
                                        <td colSpan={5} className="py-6 text-center text-slate-500 italic">No logs recorded on your transactions database.</td>
                                      </tr>
                                    );
                                  }
                                  return listTxs.slice(-20).reverse().map((t, idx) => (
                                    <tr key={idx} className="border-b border-slate-100 last:border-none hover:bg-slate-50/40 text-slate-600">
                                      <td className="p-4 font-mono">{t.timestamp}</td>
                                      <td className="p-4 font-mono">{t.txId}</td>
                                      <td className="p-4">
                                        <span className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wide border ${
                                          t.type === "DEPOSIT" ? "bg-green-50 text-green-700 border-green-150" : "bg-red-50 text-red-700 border-red-150"
                                        }`}>
                                          {t.type}
                                        </span>
                                      </td>
                                      <td className="p-4 font-mono text-right font-medium text-slate-900">
                                        PKR {t.amount.toLocaleString()}
                                      </td>
                                      <td className="p-4 pl-6 text-slate-500 italic">{t.notes}</td>
                                    </tr>
                                  ));
                                })()}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* CHANGING PIN */}
                      {customerSubTab === "changepin" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto shadow-sm shadow-slate-100/50">
                          <h4 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2 uppercase tracking-wide">
                            <Key className="w-5 h-5 text-blue-600" />
                            <span>Update Security PIN Code</span>
                          </h4>

                          <form onSubmit={handleChangePin} className="space-y-4">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Current PIN
                              </label>
                              <input 
                                type="password" 
                                placeholder="Enter current numerical key"
                                value={oldPin}
                                onChange={(e) => setOldPin(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono tracking-widest text-center"
                                required
                              />
                            </div>
                            
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                New Secure PIN
                              </label>
                              <input 
                                type="password" 
                                placeholder="Enter 4-6 digit numeric key"
                                maxLength={6}
                                value={newPin}
                                onChange={(e) => setNewPin(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono tracking-widest text-center"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Confirm New PIN
                              </label>
                              <input 
                                type="password" 
                                placeholder="Verify matching PIN key"
                                maxLength={6}
                                value={confirmNewPinState}
                                onChange={(e) => setConfirmNewPinState(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono tracking-widest text-center"
                                required
                              />
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-xs shadow-xs cursor-pointer uppercase tracking-wider"
                            >
                              Acknowledge Secure Key Update
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  )}

                  {/* POSITION 2: CLERK INTERFACE MODULE */}
                  {loggedUser.role === "CLERK" && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-slate-800">
                      
                      {/* Search Panel left side */}
                      <div className="md:col-span-8 space-y-6">
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm shadow-slate-100/30">
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                            🔍 Locate Customer Account Dossier
                          </h4>

                          <form onSubmit={handleClerkSearch} className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Search User ID (e.g. C001, C003)" 
                              value={clerkSearchId}
                              onChange={(e) => setClerkSearchId(e.target.value)}
                              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition font-mono font-medium"
                              required
                            />
                            <button 
                              type="submit"
                              className="bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs px-5 rounded-lg transition-all uppercase tracking-wide cursor-pointer"
                            >
                              Search
                            </button>
                          </form>
                        </div>

                        {/* Search result dossier description */}
                        {clerkSearchResult ? (
                          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm shadow-slate-100/30 animate-in fade-in duration-150">
                            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                              <h5 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                <span>📋 Profile Dossier:</span>
                                <strong className="text-blue-600 font-mono text-sm">{clerkSearchResult.userId}</strong>
                              </h5>
                              
                              <div>
                                {clerkSearchResult.isLocked ? (
                                  <span className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 rounded font-mono text-[10px] uppercase font-bold tracking-wider animate-pulse">
                                    ⛔ LOCKED STRIKES
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded font-mono text-[10px] uppercase font-bold tracking-wider">
                                    ✅ ACTIVE LEDGER
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-xs">
                              <div>
                                <span className="text-slate-550 uppercase tracking-widest font-semibold block text-[10px]">Full Name:</span>
                                <strong className="text-slate-900 mt-1 block text-sm">{clerkSearchResult.name}</strong>
                              </div>
                              <div>
                                <span className="text-slate-550 uppercase tracking-widest font-semibold block text-[10px]">Linked Ledger account:</span>
                                <strong className="text-slate-900 mt-1 block text-sm font-mono">
                                  {accounts.find(a => a.ownerUserId === clerkSearchResult.userId)?.accountId || "N/A"}
                                </strong>
                              </div>
                              <div>
                                <span className="text-slate-550 uppercase tracking-widest font-semibold block text-[10px]">Current Ledger Balance:</span>
                                <strong className="text-slate-400 mt-1 block text-sm font-mono italic">
                                  •••••••• [CONFIDENTIAL]
                                </strong>
                              </div>
                              <div>
                                <span className="text-slate-550 uppercase tracking-widest font-semibold block text-[10px]">Fail Attempts:</span>
                                <strong className="text-slate-900 mt-1 block text-sm font-mono">{clerkSearchResult.loginAttempts} strikes</strong>
                              </div>
                            </div>

                            {/* Clerk modification controllers */}
                            <div className="pt-4 border-t border-slate-100 flex gap-2">
                              {clerkSearchResult.isLocked && (
                                <button
                                  onClick={() => handleClerkUnlock(clerkSearchResult.userId)}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm cursor-pointer uppercase transition-all"
                                >
                                  🔓 Unlock Profile Cards
                                </button>
                              )}
                              
                              <button
                                onClick={() => handleClerkResetAttempts(clerkSearchResult.userId)}
                                className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 font-semibold text-xs px-4 py-2.5 rounded-lg shadow-sm cursor-pointer uppercase transition"
                              >
                                🔄 Cleared Lock attempts
                              </button>
                            </div>

                          </div>
                        ) : (
                          <div className="bg-white border border-dashed border-slate-200 p-8 text-center rounded-2xl text-slate-400 text-xs italic shadow-sm shadow-slate-100/10">
                            Please query a client ID from the Search bar to proceed dossier unlocks.
                          </div>
                        )}
                      </div>

                      {/* Right Clerk session journal audit */}
                      <div className="md:col-span-4">
                        <div className="bg-[#1a2a4a] border border-[#111c32] rounded-2xl p-5 text-slate-100 shadow-md shadow-slate-250/20">
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3 pb-2 border-b border-[#233860]">
                            📝 Clerk Session Audit Tracker
                          </h4>
                          
                          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                            {clerkSessionLogs.length === 0 ? (
                              <p className="text-slate-350 italic text-[11px] text-center py-4">No active workspace logs.</p>
                            ) : (
                              clerkSessionLogs.map((log, idx) => (
                                <div key={idx} className="border-b border-[#233860]/50 pl-2 pb-1.5 last:border-none text-[10px] leading-relaxed text-slate-200 font-mono">
                                  ⚡ {log}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  )}

                  {/* POSITION 3: TECHNICIAN HARWARE MODULE */}
                  {loggedUser.role === "TECHNICIAN" && (
                    <div className="space-y-6">
                      
                      {/* Machine hardware cash level indicators widgets */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white border-l-4 border-blue-600 border-y border-r border-slate-200 p-5 rounded-xl shadow-sm shadow-slate-100/50">
                          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Vault Cash Stock</p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">PKR {atmCash.toLocaleString()}</p>
                        </div>
                        <div className="bg-white border-l-4 border-purple-600 border-y border-r border-slate-200 p-5 rounded-xl shadow-sm shadow-slate-100/50">
                          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Last Refill Date</p>
                          <p className="text-sm font-extrabold text-slate-900 mt-2 font-mono">{atmRefillTime}</p>
                        </div>
                        <div className="bg-white border-l-4 border-emerald-600 border-y border-r border-slate-200 p-5 rounded-xl shadow-sm shadow-slate-100/50">
                          <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Transactions Since Refill</p>
                          <p className="text-2xl font-extrabold text-emerald-800 mt-1 font-mono">{atmTxSinceRefill} txs</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-slate-800">
                        
                        {/* Refill additions form */}
                        <div className="md:col-span-7">
                          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm shadow-slate-100">
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                              <span>💵 Refined Vault Cash Refill</span>
                            </h4>

                            <form onSubmit={handleTechRefill} className="space-y-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Refill addition Amount (PKR)
                                </label>
                                <input 
                                  type="number" 
                                  min="1000"
                                  placeholder="e.g. 50000, 100000"
                                  value={techRefillVal}
                                  onChange={(e) => setTechRefillVal(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-850 text-sm focus:outline-none focus:border-blue-500 focus:bg-white font-mono"
                                  required
                                />
                                <span className="text-[10px] text-slate-400 mt-1 block">Increments physical cash. Minimum input is PKR 1,000.</span>
                              </div>

                              <button 
                                type="submit"
                                className="bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-sm cursor-pointer uppercase transition-colors"
                              >
                                Trigger Vault Loading Ingress
                              </button>
                            </form>
                          </div>
                        </div>

                        {/* Usage daily statistic tables */}
                        <div className="md:col-span-5">
                          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm shadow-slate-100">
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3">
                              📊 Daily Usage General Report
                            </h4>
                            
                            {/* Compute summary values */}
                            {(() => {
                              const todayStr = "2026-06-03";
                              const todayTx = transactions.filter(t => t.timestamp.startsWith(todayStr));
                              const withdrawals = todayTx.filter(t => t.type === "WITHDRAWAL").reduce((sum, current) => sum + current.amount, 0);
                              const deposits = todayTx.filter(t => t.type === "DEPOSIT").reduce((sum, current) => sum + current.amount, 0);
                              return (
                                <div className="space-y-3.5 text-xs">
                                  <div className="flex justify-between pb-2.5 border-b border-slate-100">
                                    <span className="text-slate-500 uppercase tracking-wider">Metrics Date:</span>
                                    <span className="font-mono text-slate-800 font-semibold">{todayStr}</span>
                                  </div>
                                  <div className="flex justify-between pb-2.5 border-b border-slate-100">
                                    <span className="text-slate-500 uppercase tracking-wider">Deposited Sum Today:</span>
                                    <span className="font-mono text-emerald-700 font-bold">PKR {deposits.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between pb-2.5 border-b border-slate-100">
                                    <span className="text-slate-500 uppercase tracking-wider">Withdrawn Sum Today:</span>
                                    <span className="font-mono text-red-600 font-bold">PKR {withdrawals.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-550 uppercase tracking-wider">Action processed Count:</span>
                                    <span className="font-mono text-slate-800 font-semibold">{todayTx.length} items</span>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>

                          {lastTechLog && (
                            <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700">
                              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest block mb-1">⚡ LAST OPERATION LOGGED</span>
                              {lastTechLog}
                            </div>
                          )}
                        </div>

                      </div>

                    </div>
                  )}

                  {/* POSITION 4: MANAGER ADMINISTRATION MODULE */}
                  {loggedUser.role === "MANAGER" && (
                    <div className="space-y-6 text-slate-850">
                      
                      {/* ATM Vault Inventory Tracker for Managers */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 p-5 rounded-2xl">
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">ATM Vault Cash Inventory</p>
                          <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">
                            PKR {atmCash.toLocaleString()}
                          </p>
                        </div>
                        <div className="border-t sm:border-t-0 sm:border-l border-slate-200 pt-3 sm:pt-0 sm:pl-5 flex flex-col justify-center">
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Last Refill Deposited by Technician</p>
                          <p className="text-sm font-bold text-slate-800 mt-1">
                            <span className="text-emerald-700 font-mono text-base font-extrabold">PKR {atmLastRefillAmount.toLocaleString()}</span>
                            <span className="text-slate-400 font-normal text-xs ml-2 font-mono">({atmRefillTime})</span>
                          </p>
                        </div>
                      </div>
                      
                      {/* Sub-navigation tabs for customer */}
                      <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                        <button
                          onClick={() => setManagerSubTab("directory")}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            managerSubTab === "directory"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          📂 View All Accounts
                        </button>
                        <button
                          onClick={() => setManagerSubTab("provision")}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            managerSubTab === "provision"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          ➕ Provision account
                        </button>
                        <button
                          onClick={() => setManagerSubTab("override")}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            managerSubTab === "override"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          🔑 Security Override
                        </button>
                        <button
                          onClick={() => setManagerSubTab("delete")}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            managerSubTab === "delete"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          ❌ expunge desk
                        </button>
                        <button
                          onClick={() => setManagerSubTab("audit")}
                          className={`px-4 py-2 rounded-md text-xs font-bold tracking-wide transition uppercase cursor-pointer ${
                            managerSubTab === "audit"
                              ? "bg-blue-50 text-blue-700 border border-blue-100 font-bold"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          📝 audits logs journal
                        </button>
                      </div>

                      {/* SUB VIEWS MANAGER */}
                      
                      {/* 1. ACCOUNTS DIRECTORY VIEW (WITH FRONTEND SORTABLE LOGICS AS PLANNED) */}
                      {managerSubTab === "directory" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm shadow-slate-100/50">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                              Executive Account Ledger Directory
                            </h4>
                            <span className="text-[11px] text-slate-400 italic">🗣️ Sorting hint: click buttons below to sort clients.</span>
                          </div>

                          <div className="flex gap-2 text-xs">
                            <button 
                              onClick={() => {
                                if (managerSortField === "name") {
                                  setManagerSortAsc(!managerSortAsc);
                                } else {
                                  setManagerSortField("name");
                                  setManagerSortAsc(true);
                                }
                              }}
                              className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer"
                            >
                              Sort by Name {managerSortField === "name" ? (managerSortAsc ? "▲" : "▼") : "↕"}
                            </button>
                            <button 
                              onClick={() => {
                                if (managerSortField === "balance") {
                                  setManagerSortAsc(!managerSortAsc);
                                } else {
                                  setManagerSortField("balance");
                                  setManagerSortAsc(true);
                                }
                              }}
                              className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer"
                            >
                              Sort by Balance {managerSortField === "balance" ? (managerSortAsc ? "▲" : "▼") : "↕"}
                            </button>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                                  <th className="pb-3.5 pt-1">Customer Full Name</th>
                                  <th className="pb-3.5 pt-1 font-mono">User/Card ID</th>
                                  <th className="pb-3.5 pt-1 font-mono">Account Num</th>
                                  <th className="pb-3.5 pt-1">Account Type</th>
                                  <th className="pb-3.5 pt-1 text-right">Ledger Balance</th>
                                  <th className="pb-3.5 pt-1 pl-6">Locker Card Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {getSortedAccounts().map((cust, idx) => (
                                  <tr key={idx} className="border-b border-slate-50 last:border-none hover:bg-slate-50 text-slate-600">
                                    <td className="py-3 font-semibold text-slate-900">{cust.name}</td>
                                    <td className="py-3 font-mono">{cust.userId}</td>
                                    <td className="py-3 font-mono">{cust.accountId}</td>
                                    <td className="py-3">{cust.accountType}</td>
                                    <td className="py-3 font-mono text-right font-medium text-slate-900">
                                      PKR {cust.balance.toLocaleString()}
                                    </td>
                                    <td className="py-3 pl-6">
                                      {cust.isLocked ? (
                                        <span className="text-red-700 font-bold bg-red-50 text-[10px] px-2 py-0.5 rounded border border-red-150 uppercase">⛔ LOCKED</span>
                                      ) : (
                                        <span className="text-emerald-700 font-bold bg-emerald-50 text-[10px] px-2 py-0.5 rounded border border-emerald-150 uppercase">✅ ACTIVE</span>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                      {/* 2. PROVISION NEW ACCOUNT */}
                      {managerSubTab === "provision" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto shadow-sm shadow-slate-100/50">
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
                            ➕ Provision Customer Account profile
                          </h4>

                          <form onSubmit={handleManagerProvision} className="space-y-4 text-left">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Customer Full Name
                              </label>
                              <input 
                                type="text" 
                                placeholder="e.g. Alice Khan"
                                value={provName}
                                onChange={(e) => setProvName(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition"
                                required
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Secure Customer User ID
                                </label>
                                <input 
                                  type="text" 
                                  placeholder="e.g. C004"
                                  value={provUserId}
                                  onChange={(e) => setProvUserId(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-500 focus:bg-white font-mono font-medium transition"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Temporary secure pin
                                </label>
                                <input 
                                  type="password" 
                                  placeholder="4-6 numeric digits"
                                  maxLength={6}
                                  value={provPin}
                                  onChange={(e) => setProvPin(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-500 focus:bg-white font-mono text-center tracking-widest font-medium transition"
                                  required
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Opening Ledger Deposit (PKR)
                                </label>
                                <input 
                                  type="number" 
                                  placeholder="e.g. 5000"
                                  value={provInitBalance}
                                  onChange={(e) => setProvInitBalance(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-500 focus:bg-white font-mono font-medium transition"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Account Product core type
                                </label>
                                <select 
                                  value={provAccType}
                                  onChange={(e) => setProvAccType(e.target.value as "Savings" | "Checking")}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer transition"
                                >
                                  <option value="Savings">Savings Account</option>
                                  <option value="Checking">Checking Account</option>
                                </select>
                              </div>
                            </div>

                            <button
                              type="submit"
                              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-xs shadow-xs cursor-pointer uppercase tracking-wider text-center"
                            >
                              Approve customer portfolio provisioning
                            </button>
                          </form>
                        </div>
                      )}

                      {/* 3. MANAGER SECURITY OVERRIDES */}
                      {managerSubTab === "override" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-xl mx-auto shadow-sm">
                          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-4">
                            🔑 Administrative overriding controls
                          </h4>

                          <form onSubmit={handleManagerOverride} className="space-y-4 text-left">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Target Customer cards ID
                              </label>
                              <select
                                value={overrideSelectId}
                                onChange={(e) => setOverrideSelectId(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 text-slate-900 cursor-pointer"
                                required
                              >
                                <option value="">-- Select targeted card dossier --</option>
                                {users.filter(u => u.role === "CUSTOMER").map((u, i) => (
                                  <option key={i} value={u.userId}>{u.name} (ID: {u.userId})</option>
                                ))}
                              </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Emergency Overridden PIN key
                                </label>
                                <input 
                                  type="password" 
                                  placeholder="Leave blank to maintain"
                                  maxLength={6}
                                  value={overrideNewPin}
                                  onChange={(e) => setOverrideNewPin(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 text-sm focus:outline-none focus:border-blue-500 font-mono tracking-widest text-center"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                  Account Lock state overriding
                                </label>
                                <select
                                  value={overrideLockStatus}
                                  onChange={(e) => setOverrideLockStatus(e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 cursor-pointer"
                                >
                                  <option value="false">ACTIVE & Unlocked</option>
                                  <option value="true">LOCKED & strikes applied</option>
                                </select>
                              </div>
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-[#2563eb] hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-xs shadow-xs cursor-pointer uppercase tracking-wider text-center"
                            >
                              Dispatch security override overrides
                            </button>
                          </form>
                        </div>
                      )}

                      {/* 4. EXTERMINATING DESK ACCOUNT */}
                      {managerSubTab === "delete" && (
                        <div className="bg-white border border-red-200 rounded-2xl p-6 max-w-xl mx-auto space-y-4 shadow-sm">
                          <h4 className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-2">
                            <span>💀 Permanently delete portfolios desk</span>
                          </h4>
                          <p className="text-xs text-red-650 font-medium">
                            Selecting profiles here completely expels record arrays and balances. Verification verification overrides are mandatory!
                          </p>

                          <form onSubmit={handleManagerDelete} className="space-y-4 text-left">
                            <div>
                              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                                Select target Customer profile
                              </label>
                              <select
                                value={deleteSelectId}
                                onChange={(e) => setDeleteSelectId(e.target.value)}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 text-sm focus:outline-none focus:border-blue-500 cursor-pointer text-red-600 font-semibold"
                                required
                              >
                                <option value="">-- Choose target --</option>
                                {users.filter(u => u.role === "CUSTOMER").map((u, i) => (
                                  <option key={i} value={u.userId}>{u.name} (ID: {u.userId})</option>
                                ))}
                              </select>
                            </div>

                            <div className="flex items-center gap-2.5 py-1">
                              <input
                                type="checkbox"
                                id="confirmDeleteCheckbox"
                                checked={deleteConfirmed}
                                onChange={(e) => setDeleteConfirmed(e.target.checked)}
                                className="w-4 h-4 text-red-600 border-slate-300 rounded focus:ring-red-500 cursor-pointer"
                              />
                              <label htmlFor="confirmDeleteCheckbox" className="text-xs text-slate-600 font-medium select-none cursor-pointer">
                                Yes, I explicitly authorize permanently expunging this account.
                              </label>
                            </div>

                            <button
                              type="submit"
                              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-4 rounded-xl transition text-xs shadow-xs cursor-pointer uppercase tracking-wider text-center"
                            >
                              Exterminate account permanently
                            </button>
                          </form>
                        </div>
                      )}

                      {/* 5. AUDITING LEDGER LOGS */}
                      {managerSubTab === "audit" && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm shadow-slate-100/50">
                          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-2 border-b border-slate-150">
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                              Executive Transaction Ledger Auditing
                            </h4>
                            <div>
                              <select
                                value={managerFilterType}
                                onChange={(e) => setManagerFilterType(e.target.value)}
                                className="bg-slate-50 border border-slate-200 text-slate-700 text-xs px-3.5 py-1.5 rounded-lg focus:outline-none cursor-pointer font-semibold"
                              >
                                <option value="ALL">Show All transaction logs</option>
                                <option value="WITHDRAWAL">Withdrawals only</option>
                                <option value="DEPOSIT">Deposits only</option>
                                <option value="ACCOUNT_CREATION">Provisionings only</option>
                                <option value="OVERRIDE">Overrides only</option>
                              </select>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left">
                              <thead>
                                <tr className="border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                                  <th className="pb-3 pt-1">DateTime Timestamp</th>
                                  <th className="pb-3 pt-1">TX ID</th>
                                  <th className="pb-3 pt-1">Account ID</th>
                                  <th className="pb-3 pt-1">Action Category</th>
                                  <th className="pb-3 pt-1 text-right">Value (PKR)</th>
                                  <th className="pb-3 pt-1 pl-6">Trace References</th>
                                </tr>
                              </thead>
                              <tbody>
                                {transactions
                                  .filter(t => managerFilterType === "ALL" || t.type === managerFilterType)
                                  .slice(-30)
                                  .reverse()
                                  .map((t, idx) => (
                                    <tr key={idx} className="border-b border-slate-50 last:border-none text-slate-650 hover:bg-slate-50">
                                      <td className="py-2.5 font-mono">{t.timestamp}</td>
                                      <td className="py-2.5 font-mono">{t.txId}</td>
                                      <td className="py-2.5 font-mono">{t.accountId}</td>
                                      <td>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                                          t.type === "DEPOSIT" ? "bg-green-50 text-green-700 border-green-150" :
                                          t.type === "WITHDRAWAL" ? "bg-red-50 text-red-700 border-red-150" :
                                          "bg-blue-50 text-blue-700 border-blue-150"
                                        }`}>
                                          {t.type}
                                        </span>
                                      </td>
                                      <td className="py-2.5 font-mono text-right font-medium text-slate-900">
                                        {t.amount > 0 ? `PKR ${t.amount.toLocaleString()}` : "N/A"}
                                      </td>
                                      <td className="py-2.5 pl-6 italic text-slate-500">{t.notes}</td>
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}

                    </div>
                  )}

                </div>
              </div>
            )}

          </div>
        )}

        {/* 2. SPECIFICATION CODEBASE EXPLORER */}
        {activeTab === "codebase" && (
          <div className="h-full flex flex-col md:flex-row min-h-0 bg-white">
            
            {/* Sidebar directory files trees */}
            <div className="w-full md:w-80 bg-slate-50 border-r border-slate-200 h-full overflow-y-auto shrink-0 p-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block mb-3.5 pl-1">
                📂 Source Directories Folder Trees
              </span>
              
              <div className="space-y-1">
                {codebase.map((file, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition flex flex-col gap-1 cursor-pointer ${
                      selectedFile.name === file.name
                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                       <span className="text-sm">📄</span>
                      <span className="font-semibold">{file.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono pl-5 truncate block">{file.path}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Source Code Renderer View panel */}
            <div className="flex-1 bg-white flex flex-col min-h-0 p-6 h-full overflow-y-auto border-l border-slate-100">
              
              {/* metadata descriptors */}
              <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl mb-4 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Path: <strong className="text-slate-900 font-mono font-medium">{selectedFile.path}</strong></span>
                  <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-105 rounded-full font-mono text-[10px] uppercase tracking-wider font-bold">{selectedFile.language}</span>
                </div>
                
                <div className="flex items-center gap-2 pt-2 border-t border-slate-105">
                  <span className="text-slate-400 text-[10px] uppercase tracking-widest font-bold block">Illustrates principles:</span>
                  <div className="flex gap-1.5 flex-wrap">
                    {selectedFile.oopConcepts.map((c, i) => (
                      <span key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-150 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{c}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Code Box container */}
              <div className="bg-slate-900 border border-slate-950 rounded-2xl p-5 overflow-x-auto font-mono text-xs text-slate-200 leading-relaxed shadow-sm">
                <pre>{selectedFile.code}</pre>
              </div>

            </div>

          </div>
        )}

        {/* 3. ACADEMIC BLUEPRINTS VIEW */}
        {activeTab === "blueprints" && (
          <div className="p-6 max-w-5xl mx-auto space-y-8 text-left">
            
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                Academic Blueprint mapping
              </span>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Structured Java OOP File Realignment</h2>
              <p className="text-slate-500 text-sm">
                How our design satisfies rigorous Object Oriented Architecture standards without framework magic.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              
              {/* ENCAPSULATION */}
              <div className="bg-white border border-slate-204 rounded-2xl p-6 space-y-3 shadow-sm">
                <span className="text-3xl">🔒</span>
                <h3 className="text-base font-bold text-slate-800 tracking-tight uppercase">1. Private Encapsulation</h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Data mutation flows strictly from protected gates. The balance inside <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">Account.java</code> and login strike limits inside <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">User.java</code> are private. PIN values hash instantly upon modification via <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">PinHasher</code> using SHA-256 signatures, avoiding raw exposures.
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
                  <span className="text-slate-400">// Account.java</span><br/>
                  <span className="text-blue-700 font-semibold">private double</span> balance;<br/>
                  <span className="text-blue-700 font-semibold">public boolean</span> withdraw(<span className="text-blue-700 font-semibold">double</span> amount)
                </div>
              </div>

              {/* INHERITANCE */}
              <div className="bg-white border border-slate-204 rounded-2xl p-6 space-y-3 shadow-sm">
                <span className="text-3xl">🌿</span>
                <h3 className="text-base font-bold text-slate-800 tracking-tight uppercase">2. Strict Inheritances</h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  We declared a hierarchy leveraging subclass expansions. <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">User.java</code> is abstract. Its child <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">Customer</code> specializes card accounts. Its second branch <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">BankStaff</code> is further inherited by physical clerk, technician, and manager roles.
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
                  <span className="text-slate-400">// Customer.java</span><br/>
                  <span className="text-blue-700 font-semibold">public class</span> Customer <span className="text-blue-700 font-semibold">extends</span> User &#123;...&#125;
                </div>
              </div>

              {/* POLYMORPHISM */}
              <div className="bg-white border border-slate-204 rounded-2xl p-6 space-y-3 shadow-sm">
                <span className="text-3xl">🎭</span>
                <h3 className="text-base font-bold text-slate-800 tracking-tight uppercase">3. Polymorphism</h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Achieved dynamically via Method Overriding of abstract view declarations (<code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">getDashboardView()</code>), allowing routers to dispatch view destinations cleanly. Statically illustrated by Method Overloading on deposits (<code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">deposit(amount)</code> vs <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">deposit(amount, note)</code>).
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
                  <span className="text-slate-400">// Account.java Overloading</span><br/>
                  deposit(<span className="text-blue-700 font-semibold">double</span> amt)<br/>
                  deposit(<span className="text-blue-700 font-semibold">double</span> amt, String note)
                </div>
              </div>

              {/* ABSTRACTION */}
              <div className="bg-white border border-slate-204 rounded-2xl p-6 space-y-3 shadow-sm">
                <span className="text-3xl">📦</span>
                <h3 className="text-base font-bold text-slate-800 tracking-tight uppercase">4. Interface Abstraction</h3>
                <p className="text-slate-500 text-xs leading-relaxed">
                  Abstract patterns isolate ledger contracts and corporate duties away from business routers. <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">Transactable.java</code> governs transactional balances, while <code className="text-slate-700 font-mono bg-slate-50 border border-slate-100 px-1 py-0.5 rounded text-[11px]">StaffAction.java</code> mandates staff duty behaviors.
                </p>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs font-mono text-slate-700">
                  <span className="text-slate-400 font-semibold">// Transactable.java Interface Contract</span><br/>
                  <span className="text-blue-700 font-semibold">public interface</span> Transactable &#123;...&#125;
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

    </div>
  );
}
