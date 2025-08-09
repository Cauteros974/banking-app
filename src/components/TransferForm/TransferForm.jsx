import { useState } from "react";
import { useBank } from "../../context/BankContext";
import styles from "./TransferForm.module.css";

export default function TransferForm() {
  const { makeTransfer } = useBank();
  const [form, setForm] = useState({
    toAccount: "",
    amount: "",
    description: "",
  });
  const [status, setStatus] = useState({ loading: false, error: null, success: null });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null, success: null });

    const amountNum = parseFloat(form.amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setStatus({ loading: false, error: "Enter a valid amount", success: null });
      return;
    }

    try {
      await makeTransfer({
        toAccount: form.toAccount,
        amount: amountNum,
        description: form.description,
      });
      setStatus({ loading: false, error: null, success: "Transfer successful!" });
      setForm({ toAccount: "", amount: "", description: "" });
    } catch (err) {
      setStatus({ loading: false, error: err.message, success: null });
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <label>
        Recipient Account #
        <input
          type="text"
          name="toAccount"
          value={form.toAccount}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Amount ($)
        <input
          type="number"
          step="0.01"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Description (optional)
        <input
          type="text"
          name="description"
          value={form.description}
          onChange={handleChange}
        />
      </label>

      {status.error && <p className={styles.error}>{status.error}</p>}
      {status.success && <p className={styles.success}>{status.success}</p>}

      <button type="submit" disabled={status.loading}>
        {status.loading ? "Processing…" : "Send Money"}
      </button>
    </form>
  );
}