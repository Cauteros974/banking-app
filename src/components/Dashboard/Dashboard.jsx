import { useAuth } from "../../context/AuthContext";
import { useBank } from "../../context/BankContext";
import TransactionsList from "../TransactionsList/TransactionsList";
import TransferForm from "../TransferForm/TransferForm";
import styles from "./Dashboard.module.css";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { balance, loading } = useBank();

  const handleLogout = () => {
    logout();
    // In real world you might also redirect
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1>Welcome, {user?.name ?? "Customer"}!</h1>
        <button onClick={handleLogout} className={styles.logoutBtn}>
          Log out
        </button>
      </header>

      <section className={styles.balanceSection}>
        <h2>Your Balance</h2>
        {loading ? (
          <p>Loading…</p>
        ) : (
          <p className={styles.balance}>${balance.toFixed(2)}</p>
        )}
      </section>

      <section className={styles.transferSection}>
        <h2>Transfer Money</h2>
        <TransferForm />
      </section>

      <section className={styles.txnSection}>
        <h2>Recent Transactions</h2>
        <TransactionsList />
      </section>
    </div>
  );
}