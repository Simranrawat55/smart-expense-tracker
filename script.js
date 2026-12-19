
// ======================================
// SMART EXPENSE TRACKER
// CRUD OPERATIONS
// ======================================

// 1. Select HTML Elements

const transactionForm = document.getElementById("transactionForm");

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const categoryFilter = document.getElementById("categoryFilter");
const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const totalBalanceElement = document.getElementById("totalBalance");

const transactionList = document.getElementById("transactionList");
const emptyMessage = document.getElementById("emptyMessage");

categoryFilter.addEventListener("change", displayTransactions);

// 2. Transaction Array

// Load transactions from LocalStorage

let transactions = [];

try {
    const savedTransactions = localStorage.getItem("transactions");

    transactions = savedTransactions
        ? JSON.parse(savedTransactions)
        : [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }

} catch (error) {
    console.error("Unable to load transactions:", error);
    transactions = [];
}

// Store ID of transaction being edited
let editId = null;

// 3. Format Currency

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Save transactions to LocalStorage

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}

// 4. Set Today's Date

function setTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    dateInput.value = `${year}-${month}-${day}`;
}

setTodayDate();

// 5. Create and Update Transaction

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !title ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editId !== null) {

        // UPDATE operation
        transactions = transactions.map(function(transaction) {

            if (transaction.id === editId) {
                return {
                    ...transaction,
                    title,
                    amount,
                    type,
                    category,
                    date
                };
            }

            return transaction;
        });

        editId = null;

    } else {

        // CREATE operation
        const transaction = {
            id: Date.now(),
            title,
            amount,
            type,
            category,
            date
        };

        transactions.push(transaction);
    }

   // Save transaction data
saveTransactions();

transactionForm.reset();
setTodayDate();

document.querySelector(".add-btn").textContent =
    "+ Add Transaction";

updateDashboard();
displayTransactions(); 

});

// 6. Calculate Dashboard Amounts

function updateDashboard() {

    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    const totalExpense = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    const totalBalance = totalIncome - totalExpense;

    totalIncomeElement.textContent = formatCurrency(totalIncome);

    totalExpenseElement.textContent = formatCurrency(totalExpense);

    totalBalanceElement.textContent = formatCurrency(totalBalance);
    updateExpenseChart();
}

// 7. Display Transactions


function displayTransactions() {

    transactionList.innerHTML = "";

    const selectedCategory = categoryFilter.value;

    const filteredTransactions = selectedCategory === "All"
        ? transactions
        : transactions.filter(
            transaction => transaction.category === selectedCategory
        );

    emptyMessage.style.display =
        filteredTransactions.length === 0 ? "block" : "none";

    const latestTransactions = [...filteredTransactions].reverse();

    latestTransactions.forEach(transaction => {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.title;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        const amount = document.createElement("span");
        amount.className = "transaction-amount";

        if (transaction.type === "income") {
            amount.classList.add("income-text");
            amount.textContent =
                "+ " + formatCurrency(transaction.amount);
        } else {
            amount.classList.add("expense-text");
            amount.textContent =
                "- " + formatCurrency(transaction.amount);
        }

        info.appendChild(title);
        info.appendChild(details);

        item.appendChild(info);
        item.appendChild(amount);

        // Edit and Delete buttons
        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.addEventListener("click", () => {
            editTransaction(transaction.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        item.appendChild(actions);

        transactionList.appendChild(item);
    });
}

// 8. Edit Transaction

function editTransaction(id) {

    const transaction = transactions.find(function(item) {
        return item.id === id;
    });

    if (!transaction) return;

    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;
    typeInput.value = transaction.type;
    categoryInput.value = transaction.category;
    dateInput.value = transaction.date;

    editId = id;

    document.querySelector(".add-btn").textContent =
        "Update Transaction";

    transactionForm.scrollIntoView({
        behavior: "smooth"
    });
}

// 9. Delete Transaction

function deleteTransaction(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmed) return;

    transactions = transactions.filter(function(transaction) {
        return transaction.id !== id;

    });


 saveTransactions();

    if (editId === id) {
        editId = null;
        transactionForm.reset();
        setTodayDate();
        saveTransactions();

        document.querySelector(".add-btn").textContent =
            "+ Add Transaction";
    }

    updateDashboard();
    displayTransactions();
}
let expenseChart;

function updateExpenseChart() {

    const categories = [
        "Food",
        "Shopping",
        "Travel",
        "Bills",
        "Education",
        "Other"
    ];

    const categoryTotals = categories.map(category => {

        return transactions
            .filter(transaction =>
                transaction.type === "expense" &&
                transaction.category === category
            )
            .reduce((total, transaction) =>
                total + Number(transaction.amount), 0
            );

    });

    const ctx = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: categories,
            datasets: [{
                label: "Expenses",
                data: categoryTotals,
                backgroundColor: [
                    "#6366f1",
                    "#f59e0b",
                    "#10b981",
                    "#ef4444",
                    "#8b5cf6",
                    "#06b6d4"
                ]
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    const exportBtn = document.getElementById("exportBtn");

exportBtn.addEventListener("click", exportTransactions);

function exportTransactions() {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = ["Title", "Amount", "Type", "Category", "Date"];

    const rows = transactions.map(transaction => [
        transaction.title,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date
    ]);

    const csvContent = [
        headers.join(","),
        ...rows.map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        )
    ].join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);
}
}

// 10. Initial Display

updateDashboard();
displayTransactions();
