let mockBalance = 1250.75;
let mockTransactions = [
  {
    id: "t1",
    date: "2024-08-01",
    description: "Salary",
    amount: 2500,
    type: "credit",
  },
  {
    id: "t2",
    date: "2024-08-04",
    description: "Coffee Shop",
    amount: -4.5,
    type: "debit",
  },
];

const delay = (ms = 500) => new Promise((res) => setTimeout(res, ms));

export const login = async (username, password) => {
  await delay();

  if (username === "user@example.com" && password === "password123") {
    return { id: "u1", name: "John Doe", email: "user@example.com" };
  }
  throw new Error("Invalid credentials");
};

export const fetchBalance = async () => {
  await delay();
  return mockBalance;
};

export const transferMoney = async ({ toAccount, amount, description }) => {
  await delay();
  if (amount <= 0) throw new Error("Amount must be positive");
  if (amount > mockBalance) throw new Error("Insufficient funds");
  if (!toAccount) throw new Error("Recipient account required");

  mockBalance -= amount;
  const newTxn = {
    id: `t${Data.now()}`,
    date: new Data().toISOString().split("T")[0],
    description: description || `Transfer to ${toAccount}`,
    amount: -amount,
    type: "debit",
  };
  mockTransactions.unshift(newTxn);
  return newTxn;
};
