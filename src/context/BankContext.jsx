import { createContext, useContext, useState, useEffect } from "react";
import {
  fetchBalance,
  fetchTransactions,
  transferMoney,
} from "../api/api";

const BankContext = createContext(null);
export const useBank = () => useContext(BankContext);

export const BankProvider = ({ children }) => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bal, txns] = await Promise.all([
        fetchBalance(),
        fetchTransactions(),
      ]);
      setBalance(bal);
      setTransactions(txns);
    } catch (e) {
      console.error("Failed to load bank data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const makeTransfer = async ({ toAccount, amount, description }) => {
    const oldBalance = balance;
    setBalance((b) => b - amount);
    try {
      const newTxn = await transferMoney({ toAccount, amount, description });
      setTransactions((prev) => [newTxn, ...prev]);
    } catch (e) {
      setBalance(oldBalance);
      throw e;
    }
  };

  return (
    <BankContext.Provider
      value={{ balance, transactions, loading, makeTransfer, reload: loadData }}
    >
      {children}
    </BankContext.Provider>
  );
};