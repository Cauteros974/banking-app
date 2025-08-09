import { useBank } from "../../context/BankContext";
import styles from "./TransactionsList.module.css";

export default function TransactionsList() {
  const { transactions, loading } = useBank();

  if (loading) return <p>Loading transactions…</p>;
  if (!transactions.length) return <p>No recent activity.</p>;

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th className={styles.alignRight}>Amount</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((txn) => (
          <tr key={txn.id} className={txn.type === "credit" ? styles.credit : styles.debit}>
            <td>{txn.date}</td>
            <td>{txn.description}</td>
            <td className={styles.alignRight}>
              {txn.type === "debit" ? "-" : "+"}${Math.abs(txn.amount).toFixed(2)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}