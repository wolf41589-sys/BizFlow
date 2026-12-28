
/* =====================================================
   BIZFLOW BUSINESS MANAGEMENT SYSTEM
   Fresh rebuild - Version 2.0
   ===================================================== */

"use strict";

/* =====================================================
   1. SETTINGS AND DATA
   ===================================================== */

const STORAGE_KEY = "bizflow_data_v2";

const defaultData = {
    products: [],
    sales: [],
    purchases: [],
    expenses: [],
    customers: [],
    suppliers: [],
    messages: [],
    securityEvents: [],
    announcements: [],
    settings: {
        businessName: "My Business",
        currency: "TZS",
        darkMode: false,
        seasonalMode: "automatic",
        seasonalTheme: "auto",
        maintenanceMode: false,
        features: {
            ai: true,
            reports: true,
            inventory: true,
            backup: true
        }
    }
};

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return structuredClone(defaultData);
        }

        const parsed = JSON.parse(saved);

        return {
            ...structuredClone(defaultData),
            ...parsed,
            settings: {
                ...defaultData.settings,
                ...(parsed.settings || {}),
                features: {
                    ...defaultData.settings.features,
                    ...(parsed.settings?.features || {})
                }
            }
        };
    } catch (error) {
        console.error("Could not load BizFlow data:", error);
        return structuredClone(defaultData);
    }
}

let data = loadData();

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Could not save BizFlow data:", error);
        notify("Unable to save data. Export a backup if possible.", "error");
        return false;
    }
}

/* =====================================================
   2. HELPER FUNCTIONS
   ===================================================== */

function $(id) {
    return document.getElementById(id);
}

function today() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function numberValue(id) {
    return Number($(id)?.value) || 0;
}

function money(amount) {
    const currency = data.settings.currency || "TZS";

    return `${currency} ${Number(amount || 0).toLocaleString("en-TZ", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;
}

function makeId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function notify(message, type = "success") {
    let notification = $("bizflow-notification");

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "bizflow-notification";

        Object.assign(notification.style, {
            position: "fixed",
            right: "20px",
            bottom: "20px",
            padding: "14px 20px",
            borderRadius: "10px",
            color: "white",
            zIndex: "9999",
            boxShadow: "0 5px 20px rgba(0,0,0,0.2)",
            maxWidth: "320px"
        });

        document.body.appendChild(notification);
    }

    notification.style.background =
        type === "error" ? "#d93645" : "#159b69";

    notification.textContent = message;
    notification.style.display = "block";

    clearTimeout(notification.hideTimer);

    notification.hideTimer = setTimeout(() => {
        notification.style.display = "none";
    }, 3500);
}

function logSecurityEvent(message) {
    data.securityEvents.unshift({
        id: makeId(),
        type: "Activity",
        description: message,
        date: new Date().toISOString()
    });

    data.securityEvents = data.securityEvents.slice(0, 100);
    saveData();
}

function getProduct(id) {
    return data.products.find(product => product.id === id);
}

function setTodayDefaults() {
    [
        "sale-date",
        "purchase-date",
        "expense-date",
        "dashboard-start",
        "dashboard-end",
        "report-start",
        "report-end"
    ].forEach(id => {
        const element = $(id);

        if (element && !element.value) {
            element.value = today();
        }
    });
}

/* =====================================================
   END OF PART 1
   ===================================================== */

/* =====================================================
   3. APPLICATION NAVIGATION
   ===================================================== */

const pageTitles = {
    dashboard: "Dashboard",
    sales: "Sales & POS",
    inventory: "Inventory",
    purchases: "Purchases",
    expenses: "Expenses",
    customers: "Customers",
    suppliers: "Suppliers",
    reports: "Financial Reports",
    calculator: "Business Calculator",
    julieth: "Julieth AI",
    security: "Security Center",
    "owner-console": "Owner Console",
    settings: "Settings"
};

function showPage(pageName) {
    const pages = document.querySelectorAll(".page");

    pages.forEach(page => {
        page.hidden = page.id !== pageName;
    });

    document.querySelectorAll("[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const title = $("page-title");

    if (title) {
        title.textContent = pageTitles[pageName] || "BizFlow";
    }

    if (pageName === "dashboard") {
        renderDashboard();
    }

    if (pageName === "inventory") {
        renderInventory();
    }

    if (pageName === "sales") {
        renderSales();
    }

    if (pageName === "purchases") {
        renderPurchases();
    }

    if (pageName === "expenses") {
        renderExpenses();
    }

    if (pageName === "customers") {
        renderCustomers();
    }

    if (pageName === "suppliers") {
        renderSuppliers();
    }

    if (pageName === "security") {
        renderSecurity();
    }

    if (pageName === "reports") {
        renderReports();
    }

    if (pageName === "owner-console") {
        renderOwnerConsole();
    }
}

function setupNavigation() {
    document.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {
            const pageName = button.dataset.page;

            if (pageName && $(pageName)) {
                showPage(pageName);
            }
        });
    });
}

/* =====================================================
   4. APPLICATION STARTUP
   ===================================================== */

function initializeApplication() {
    const app = $("app-container");

    if (app) {
        app.hidden = false;
    }

    const businessName = data.settings.businessName || "My Business";

    if ($("sidebar-business-name")) {
        $("sidebar-business-name").textContent = businessName;
    }

    if ($("business-name")) {
        $("business-name").value = businessName;
    }

    if ($("business-currency")) {
        $("business-currency").value = data.settings.currency || "TZS";
    }

    if ($("current-date")) {
        $("current-date").textContent =
            new Date().toLocaleDateString("en-TZ", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });
    }

    setTodayDefaults();
    setupNavigation();

    if (data.settings.darkMode) {
        document.body.classList.add("dark-mode");
    }

    document.querySelectorAll(".page").forEach(page => {
        page.hidden = page.id !== "dashboard";
    });

    showPage("dashboard");

    saveData();

    console.log("BizFlow started successfully.");
}

/* =====================================================
   5. INVENTORY MANAGEMENT
   ===================================================== */

function renderInventory() {
    const table = $("inventory-table");

    if (!table) return;

    const products = data.products;

    table.innerHTML = products.length
        ? products.map(product => `
            <tr>
                <td>${escapeHTML(product.name)}</td>
                <td>${escapeHTML(product.category || "General")}</td>
                <td>${Number(product.stock) || 0} ${escapeHTML(product.unit || "unit")}</td>
                <td>${money(product.cost)}</td>
                <td>${money(product.price)}</td>
                <td>
                    <button class="btn btn-danger"
                        data-delete-product="${escapeHTML(product.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="6">No products registered yet.</td></tr>`;

    updateProductSelectors();
}

function updateProductSelectors() {
    const options = data.products.map(product => `
        <option value="${escapeHTML(product.id)}">
            ${escapeHTML(product.name)} (Stock: ${Number(product.stock) || 0})
        </option>
    `).join("");

    ["sale-product", "purchase-product"].forEach(id => {
        const select = $(id);

        if (!select) return;

        const previousValue = select.value;

        select.innerHTML =
            `<option value="">Select product</option>` + options;

        if (data.products.some(product => product.id === previousValue)) {
            select.value = previousValue;
        }
    });
}

function setupInventoryForm() {
    const form = $("inventory-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("product-name")?.value.trim();
        const category = $("product-category")?.value.trim() || "General";
        const unit = $("product-unit")?.value || "unit";
        const stock = numberValue("product-quantity");
        const cost = numberValue("product-cost");
        const price = numberValue("product-price");
        const packageName = $("package-name")?.value.trim() || "Package";
        const packageSize = numberValue("package-size");
        const packagePrice = numberValue("package-price");

        if (!name) {
            notify("Enter a product name.", "error");
            return;
        }

        if (stock < 0 || cost < 0 || price < 0) {
            notify("Stock and prices cannot be negative.", "error");
            return;
        }

        if (packageSize < 0 || packagePrice < 0) {
            notify("Package values cannot be negative.", "error");
            return;
        }

        if ((packageSize > 0 && packagePrice === 0) ||
            (packagePrice > 0 && packageSize === 0)) {
            notify("Enter both package size and package price.", "error");
            return;
        }

        const duplicate = data.products.some(product =>
            product.name.toLowerCase() === name.toLowerCase()
        );

        if (duplicate) {
            notify("This product already exists.", "error");
            return;
        }

        const product = {
            id: makeId(),
            name,
            category,
            unit,
            stock,
            cost,
            price,
            packageName,
            packageSize,
            packagePrice
        };

        data.products.push(product);

        if (!saveData()) return;

        form.reset();

        renderInventory();
        updateDashboardAlerts();

        logSecurityEvent(`Added product: ${name}`);

        notify("Product added successfully.");
    });
}

function deleteProduct(productId) {
    const product = getProduct(productId);

    if (!product) return;

    const hasTransactions =
        data.sales.some(sale => sale.productId === productId) ||
        data.purchases.some(purchase => purchase.productId === productId);

    if (hasTransactions) {
        notify(
            "This product has transaction records and cannot be deleted.",
            "error"
        );
        return;
    }

    if (!confirm(`Delete ${product.name}?`)) return;

    data.products = data.products.filter(item => item.id !== productId);

    saveData();
    renderInventory();
    updateProductSelectors();

    logSecurityEvent(`Deleted product: ${product.name}`);

    notify("Product deleted.");
}

function setupInventoryActions() {
    const table = $("inventory-table");

    if (!table || table.dataset.ready) return;

    table.dataset.ready = "true";

    table.addEventListener("click", event => {
        const button = event.target.closest("[data-delete-product]");

        if (!button) return;

        deleteProduct(button.dataset.deleteProduct);
    });
}

/* =====================================================
   6. SALES AND POINT OF SALE (POS)
   ===================================================== */

function renderSales() {
    const table = $("sales-table");

    if (!table) return;

    table.innerHTML = data.sales.length
        ? [...data.sales].reverse().map(sale => `
            <tr>
                <td>${escapeHTML(sale.date)}</td>
                <td>${escapeHTML(sale.productName)}</td>
                <td>${Number(sale.displayQuantity ?? sale.quantity) || 0}
                    ${escapeHTML(sale.unit || "unit")}</td>
                <td>${money(sale.total)}</td>
                <td>${money(sale.profit)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="5">No sales recorded yet.</td></tr>`;

    updateProductSelectors();
}

function setupSalesForm() {
    const form = $("sales-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const productId = $("sale-product")?.value;
        const product = getProduct(productId);

        const quantity = numberValue("sale-quantity");
        const unit = $("sale-unit")?.value || "unit";
        const date = $("sale-date")?.value || today();

        if (!product) {
            notify("Please select a product.", "error");
            return;
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            notify("Enter a valid whole-number quantity.", "error");
            return;
        }

        if (!date) {
            notify("Select a sale date.", "error");
            return;
        }

        let unitsSold = quantity;
        let sellingPrice = Number(product.price) || 0;

        if (unit === "package") {
            const packageSize = Number(product.packageSize) || 0;

            if (packageSize <= 0 || !product.packagePrice) {
                notify("This product has no valid package price.", "error");
                return;
            }

            unitsSold = quantity * packageSize;
            sellingPrice = Number(product.packagePrice);
        }

        const currentStock = Number(product.stock) || 0;

        if (unitsSold > currentStock) {
            notify("Not enough stock available.", "error");
            return;
        }

        const total = quantity * sellingPrice;
        const cost = unitsSold * (Number(product.cost) || 0);
        const profit = total - cost;

        const sale = {
            id: makeId(),
            productId: product.id,
            productName: product.name,
            date,
            quantity: unitsSold,
            displayQuantity: quantity,
            unit,
            total,
            cost,
            profit
        };

        product.stock = currentStock - unitsSold;
        data.sales.push(sale);

        if (!saveData()) {
            product.stock = currentStock;
            data.sales.pop();
            return;
        }

        form.reset();
        setTodayDefaults();

        renderSales();
        renderInventory();
        updateDashboard();
        updateDashboardAlerts();

        logSecurityEvent(`Recorded sale: ${product.name}`);

        notify("Sale recorded successfully.");
    });
}

/* =====================================================
   END OF SALES SECTION
   ===================================================== */

/* =====================================================
   7. PURCHASES AND STOCK REPLENISHMENT
   ===================================================== */

function renderPurchases() {
    const table = $("purchases-table");

    if (!table) return;

    table.innerHTML = data.purchases.length
        ? [...data.purchases].reverse().map(purchase => `
            <tr>
                <td>${escapeHTML(purchase.date)}</td>
                <td>${escapeHTML(purchase.productName)}</td>
                <td>${Number(purchase.displayQuantity ?? purchase.quantity) || 0}
                    ${escapeHTML(purchase.unit || "unit")}</td>
                <td>${money(purchase.cost)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="4">No purchases recorded yet.</td></tr>`;

    updateProductSelectors();
}

function setupPurchasesForm() {
    const form = $("purchases-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const productId = $("purchase-product")?.value;
        const product = getProduct(productId);

        const quantity = numberValue("purchase-quantity");
        const unit = $("purchase-unit")?.value || "unit";
        const totalCost = numberValue("purchase-cost");
        const date = $("purchase-date")?.value || today();

        if (!product) {
            notify("Please select a product.", "error");
            return;
        }

        if (!Number.isInteger(quantity) || quantity <= 0) {
            notify("Enter a valid whole-number quantity.", "error");
            return;
        }

        if (totalCost <= 0) {
            notify("Enter a valid purchase cost.", "error");
            return;
        }

        if (!date) {
            notify("Select a purchase date.", "error");
            return;
        }

        let unitsAdded = quantity;

        if (unit === "package") {
            const packageSize = Number(product.packageSize) || 0;

            if (packageSize <= 0) {
                notify("This product has no valid package size.", "error");
                return;
            }

            unitsAdded = quantity * packageSize;
        }

        const previousStock = Number(product.stock) || 0;
        const previousCost = Number(product.cost) || 0;
        const newStock = previousStock + unitsAdded;

        const newAverageCost =
            ((previousStock * previousCost) + totalCost) / newStock;

        const purchase = {
            id: makeId(),
            productId: product.id,
            productName: product.name,
            date,
            quantity: unitsAdded,
            displayQuantity: quantity,
            unit,
            unitsAdded,
            cost: totalCost
        };

        product.stock = newStock;
        product.cost = newAverageCost;

        data.purchases.push(purchase);

        if (!saveData()) {
            product.stock = previousStock;
            product.cost = previousCost;
            data.purchases.pop();
            return;
        }

        form.reset();
        setTodayDefaults();

        renderPurchases();
        renderInventory();
        updateDashboard();
        updateDashboardAlerts();

        logSecurityEvent(`Recorded purchase: ${product.name}`);

        notify("Purchase recorded. Inventory updated.");
    });
}

/* =====================================================
   END OF PURCHASES SECTION
   ===================================================== */

/* =====================================================
   8. EXPENSES MANAGEMENT
   ===================================================== */

function renderExpenses() {
    const table = $("expenses-table");

    if (!table) return;

    table.innerHTML = data.expenses.length
        ? [...data.expenses].reverse().map(expense => `
            <tr>
                <td>${escapeHTML(expense.date)}</td>
                <td>${escapeHTML(expense.description)}</td>
                <td>${escapeHTML(expense.category)}</td>
                <td>${money(expense.amount)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="4">No expenses recorded yet.</td></tr>`;
}

function setupExpensesForm() {
    const form = $("expenses-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const description = $("expense-description")?.value.trim();
        const category = $("expense-category")?.value || "Other";
        const amount = numberValue("expense-amount");
        const date = $("expense-date")?.value || today();

        if (!description) {
            notify("Enter an expense description.", "error");
            return;
        }

        if (amount <= 0) {
            notify("Enter a valid expense amount.", "error");
            return;
        }

        if (!date) {
            notify("Select an expense date.", "error");
            return;
        }

        const expense = {
            id: makeId(),
            description,
            category,
            amount,
            date
        };

        data.expenses.push(expense);

        if (!saveData()) {
            data.expenses.pop();
            return;
        }

        form.reset();
        setTodayDefaults();

        renderExpenses();
        updateDashboard();

        logSecurityEvent(`Recorded expense: ${description}`);

        notify("Expense recorded successfully.");
    });
}

/* =====================================================
   END OF EXPENSES SECTION
   ===================================================== */

/* =====================================================
   9. CUSTOMERS AND SUPPLIERS
   ===================================================== */

/* ---------------- CUSTOMERS ---------------- */

function renderCustomers() {
    const table = $("customers-table");

    if (!table) return;

    table.innerHTML = data.customers.length
        ? data.customers.map(customer => `
            <tr>
                <td>${escapeHTML(customer.name)}</td>
                <td>${escapeHTML(customer.phone || "Not provided")}</td>
                <td>
                    <button class="btn btn-danger"
                        data-delete-customer="${escapeHTML(customer.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="3">No customers registered yet.</td></tr>`;
}

function setupCustomerForm() {
    const form = $("customer-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("customer-name")?.value.trim();
        const phone = $("customer-phone")?.value.trim();

        if (!name) {
            notify("Enter the customer name.", "error");
            return;
        }

        data.customers.push({
            id: makeId(),
            name,
            phone
        });

        if (!saveData()) {
            data.customers.pop();
            return;
        }

        form.reset();
        renderCustomers();

        logSecurityEvent(`Added customer: ${name}`);

        notify("Customer added successfully.");
    });
}

/* ---------------- SUPPLIERS ---------------- */

function renderSuppliers() {
    const table = $("suppliers-table");

    if (!table) return;

    table.innerHTML = data.suppliers.length
        ? data.suppliers.map(supplier => `
            <tr>
                <td>${escapeHTML(supplier.name)}</td>
                <td>${escapeHTML(supplier.phone || "Not provided")}</td>
                <td>
                    <button class="btn btn-danger"
                        data-delete-supplier="${escapeHTML(supplier.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `).join("")
        : `<tr><td colspan="3">No suppliers registered yet.</td></tr>`;
}

function setupSupplierForm() {
    const form = $("supplier-form");

    if (!form || form.dataset.ready) return;

    form.dataset.ready = "true";

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = $("supplier-name")?.value.trim();
        const phone = $("supplier-phone")?.value.trim();

        if (!name) {
            notify("Enter the supplier name.", "error");
            return;
        }

        data.suppliers.push({
            id: makeId(),
            name,
            phone
        });

        if (!saveData()) {
            data.suppliers.pop();
            return;
        }

        form.reset();
        renderSuppliers();

        logSecurityEvent(`Added supplier: ${name}`);

        notify("Supplier added successfully.");
    });
}

/* ---------------- DELETE ACTIONS ---------------- */

function setupContactActions() {
    const customerTable = $("customers-table");
    const supplierTable = $("suppliers-table");

    if (customerTable && !customerTable.dataset.ready) {
        customerTable.dataset.ready = "true";

        customerTable.addEventListener("click", event => {
            const button = event.target.closest("[data-delete-customer]");

            if (!button) return;

            const id = button.dataset.deleteCustomer;

            if (!confirm("Delete this customer?")) return;

            data.customers = data.customers.filter(item => item.id !== id);

            if (saveData()) {
                renderCustomers();
                notify("Customer deleted.");
            }
        });
    }

    if (supplierTable && !supplierTable.dataset.ready) {
        supplierTable.dataset.ready = "true";

        supplierTable.addEventListener("click", event => {
            const button = event.target.closest("[data-delete-supplier]");

            if (!button) return;

            const id = button.dataset.deleteSupplier;

            if (!confirm("Delete this supplier?")) return;

            data.suppliers = data.suppliers.filter(item => item.id !== id);

            if (saveData()) {
                renderSuppliers();
                notify("Supplier deleted.");
            }
        });
    }
}

/* =====================================================
   END OF CUSTOMERS AND SUPPLIERS SECTION
   ===================================================== */

/* =====================================================
   10. FINANCIAL CALCULATIONS
   ===================================================== */

function getFinancials(startDate, endDate) {
    const sales = data.sales.filter(sale =>
        sale.date >= startDate && sale.date <= endDate
    );

    const expenses = data.expenses.filter(expense =>
        expense.date >= startDate && expense.date <= endDate
    );

    const revenue = sales.reduce(
        (total, sale) => total + (Number(sale.total) || 0),
        0
    );

    const costOfGoods = sales.reduce(
        (total, sale) => total + (Number(sale.cost) || 0),
        0
    );

    const grossProfit = revenue - costOfGoods;

    const totalExpenses = expenses.reduce(
        (total, expense) => total + (Number(expense.amount) || 0),
        0
    );

    const netProfit = grossProfit - totalExpenses;

    return {
        sales,
        expenses,
        revenue,
        costOfGoods,
        grossProfit,
        totalExpenses,
        netProfit
    };
}

/* =====================================================
   11. DASHBOARD
   ===================================================== */

function getDashboardDates() {
    const period = $("dashboard-period")?.value || "today";
    const now = new Date();

    let start = new Date(now);
    let end = new Date(now);

    if (period === "week") {
        const day = now.getDay();
        const difference = day === 0 ? 6 : day - 1;

        start.setDate(now.getDate() - difference);
    }

    if (period === "month") {
        start = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    if (period === "year") {
        start = new Date(now.getFullYear(), 0, 1);
    }

    if (period === "custom") {
        const customStart = $("dashboard-start")?.value;
        const customEnd = $("dashboard-end")?.value;

        return {
            start: customStart || today(),
            end: customEnd || today()
        };
    }

    const format = date => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    return {
        start: format(start),
        end: format(end)
    };
}

function renderDashboard() {
    const dates = getDashboardDates();

    if (dates.start > dates.end) {
        notify("Dashboard start date must be before end date.", "error");
        return;
    }

    const financials = getFinancials(dates.start, dates.end);

    if ($("dashboard-sales")) {
        $("dashboard-sales").textContent = money(financials.revenue);
    }

    if ($("dashboard-expenses")) {
        $("dashboard-expenses").textContent = money(financials.totalExpenses);
    }

    if ($("dashboard-gross-profit")) {
        $("dashboard-gross-profit").textContent = money(financials.grossProfit);
    }

    if ($("dashboard-net-profit")) {
        $("dashboard-net-profit").textContent = money(financials.netProfit);
    }

    renderRecentTransactions(financials.sales);
    updateDashboardAlerts();
}

function renderRecentTransactions(sales) {
    const container = $("recent-transactions");

    if (!container) return;

    const recent = [...sales].reverse().slice(0, 5);

    container.innerHTML = recent.length
        ? recent.map(sale => `
            <div class="transaction-item">
                <div>
                    <strong>${escapeHTML(sale.productName)}</strong>
                    <small>${escapeHTML(sale.date)}</small>
                </div>
                <strong>${money(sale.total)}</strong>
            </div>
        `).join("")
        : "<p>No recent transactions.</p>";
}

function updateDashboard() {
    renderDashboard();
}

function updateDashboardAlerts() {
    const container = $("dashboard-alerts");

    if (!container) return;

    const lowStock = data.products.filter(product =>
        (Number(product.stock) || 0) <= 5
    );

    container.innerHTML = lowStock.length
        ? lowStock.map(product => `
            <div class="alert-item">
                <strong>${escapeHTML(product.name)}</strong>
                <span>Low stock: ${Number(product.stock) || 0}</span>
            </div>
        `).join("")
        : "<p>All products have sufficient stock.</p>";
}

/* =====================================================
   END OF FINANCIAL AND DASHBOARD SECTION
   ===================================================== */

/* =====================================================
   12. FINANCIAL REPORTS
   ===================================================== */

function renderReports() {
    const startInput = $("report-start");
    const endInput = $("report-end");

    const startDate = startInput?.value || today();
    const endDate = endInput?.value || today();

    if (startDate > endDate) {
        notify("Start date cannot be after end date.", "error");
        return;
    }

    const report = getFinancials(startDate, endDate);

    if ($("report-sales")) {
        $("report-sales").textContent = money(report.revenue);
    }

    if ($("report-expenses")) {
        $("report-expenses").textContent = money(report.totalExpenses);
    }

    if ($("report-gross-profit")) {
        $("report-gross-profit").textContent = money(report.grossProfit);
    }

    if ($("report-net-profit")) {
        $("report-net-profit").textContent = money(report.netProfit);
    }

    const table = $("report-table");

    if (!table) return;

    const transactions = [
        ...report.sales.map(item => ({
            date: item.date,
            type: "Sale",
            description: item.productName,
            amount: item.total
        })),
        ...report.expenses.map(item => ({
            date: item.date,
            type: "Expense",
            description: item.description,
            amount: -item.amount
        }))
    ].sort((a, b) => a.date.localeCompare(b.date));

    table.innerHTML = transactions.length
        ? transactions.map(item => `
            <tr>
                <td>${escapeHTML(item.date)}</td>
                <td>${escapeHTML(item.type)}</td>
                <td>${escapeHTML(item.description)}</td>
                <td>${money(item.amount)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="4">No transactions in this period.</td></tr>`;
}

function setupReports() {
    const button = $("generate-report");

    if (!button || button.dataset.ready) return;

    button.dataset.ready = "true";

    button.addEventListener("click", renderReports);
}

/* =====================================================
   13. DAILY REPORT
   ===================================================== */

function generateDailyReport() {
    const report = getFinancials(today(), today());
    const container = $("daily-report");

    if (!container) return;

    container.hidden = false;

    container.innerHTML = `
        <h3>Daily Business Report</h3>
        <p>Date: ${today()}</p>
        <p>Total Sales: <strong>${money(report.revenue)}</strong></p>
        <p>Cost of Goods: <strong>${money(report.costOfGoods)}</strong></p>
        <p>Gross Profit: <strong>${money(report.grossProfit)}</strong></p>
        <p>Expenses: <strong>${money(report.totalExpenses)}</strong></p>
        <p>Net Profit: <strong>${money(report.netProfit)}</strong></p>
        <p>Number of Sales: ${report.sales.length}</p>
    `;
}

function setupDailyReport() {
    const button = $("daily-report-button");

    if (!button || button.dataset.ready) return;

    button.dataset.ready = "true";

    button.addEventListener("click", generateDailyReport);
}

/* =====================================================
   END OF REPORTS SECTION
   ===================================================== */

/* =====================================================
   14. BUSINESS CALCULATOR
   ===================================================== */

function calculatePackage() {
    const unitPrice = numberValue("calc-unit-price");
    const packageSize = numberValue("calc-package-size");
    const packages = numberValue("calc-packages");

    const result = $("calculator-result");

    if (!result) return;

    if (unitPrice <= 0 || packageSize <= 0 || packages <= 0) {
        result.textContent = "Enter valid positive values in all fields.";
        return;
    }

    const totalUnits = packageSize * packages;
    const totalValue = totalUnits * unitPrice;

    result.innerHTML = `
        <h3>Calculation Result</h3>
        <p>Number of packages: <strong>${packages}</strong></p>
        <p>Units per package: <strong>${packageSize}</strong></p>
        <p>Total units: <strong>${totalUnits}</strong></p>
        <p>Price per unit: <strong>${money(unitPrice)}</strong></p>
        <p>Total value: <strong>${money(totalValue)}</strong></p>
    `;
}

function setupCalculator() {
    const button = $("calculate-package");

    if (!button || button.dataset.ready) return;

    button.dataset.ready = "true";
    button.addEventListener("click", calculatePackage);
}

/* =====================================================
   END OF CALCULATOR SECTION
   ===================================================== */

/* =====================================================
   15. JULIETH AI - LOCAL BUSINESS ASSISTANT
   ===================================================== */

function getJuliethResponse(question) {
    const text = question.toLowerCase();

    const financials = getFinancials("0000-01-01", "9999-12-31");

    const lowStock = data.products.filter(product =>
        (Number(product.stock) || 0) <= 5
    );

    if (
        text.includes("hello") ||
        text.includes("hi") ||
        text.includes("hey")
    ) {
        return "Hello! I'm Julieth, your BizFlow business assistant. How can I help you today?";
    }

    if (text.includes("stock") || text.includes("inventory")) {
        if (data.products.length === 0) {
            return "Your inventory is currently empty. Add products to start tracking stock.";
        }

        return "Here is your inventory:\n\n" +
            data.products.map(product =>
                `${product.name}: ${product.stock} ${product.unit || "units"}`
            ).join("\n");
    }

    if (
        text.includes("low stock") ||
        text.includes("running out")
    ) {
        return lowStock.length
            ? "These products have low stock:\n\n" +
                lowStock.map(product =>
                    `${product.name}: ${product.stock} remaining`
                ).join("\n")
            : "Great! No products are currently below the low-stock threshold.";
    }

    if (
        text.includes("sales") ||
        text.includes("revenue")
    ) {
        return `Your recorded total sales revenue is ${money(financials.revenue)} from ${financials.sales.length} transactions.`;
    }

    if (
        text.includes("expense") ||
        text.includes("expenses")
    ) {
        return `Your recorded business expenses total ${money(financials.totalExpenses)}.`;
    }

    if (
        text.includes("profit") ||
        text.includes("earning")
    ) {
        return `Here is your business performance:\n\nRevenue: ${money(financials.revenue)}\nCost of goods: ${money(financials.costOfGoods)}\nGross profit: ${money(financials.grossProfit)}\nExpenses: ${money(financials.totalExpenses)}\nNet profit: ${money(financials.netProfit)}`;
    }

    if (text.includes("customer")) {
        return `You currently have ${data.customers.length} registered customers.`;
    }

    if (text.includes("supplier")) {
        return `You currently have ${data.suppliers.length} registered suppliers.`;
    }

    if (text.includes("product")) {
        return `You currently have ${data.products.length} registered products.`;
    }

    if (
        text.includes("help") ||
        text.includes("what can you do")
    ) {
        return "I can help you check inventory, sales, expenses, profits, customers, suppliers and low-stock products. Try asking me a question about your business.";
    }

    return "I'm still learning in this local demo. Try asking about your sales, stock, expenses, profit, customers or suppliers.";
}

function addJuliethMessage(message, sender = "assistant") {
    const container = $("julieth-messages");

    if (!container) return;

    const messageElement = document.createElement("div");

    messageElement.className =
        sender === "user" ? "chat-message user-message" : "chat-message ai-message";

    messageElement.textContent = message;

    container.appendChild(messageElement);
    container.scrollTop = container.scrollHeight;

    data.messages.push({
        id: makeId(),
        sender,
        message,
        date: new Date().toISOString()
    });

    data.messages = data.messages.slice(-100);
    saveData();
}

function setupJulieth() {
    const form = $("julieth-form");

    if (form && !form.dataset.ready) {
        form.dataset.ready = "true";

        form.addEventListener("submit", event => {
            event.preventDefault();

            const input = $("julieth-input");
            const question = input?.value.trim();

            if (!question) return;

            addJuliethMessage(question, "user");

            if (input) input.value = "";

            const answer = getJuliethResponse(question);

            setTimeout(() => {
                addJuliethMessage(answer, "assistant");
            }, 300);
        });
    }

    const clearButton = $("clear-chat");

    if (clearButton && !clearButton.dataset.ready) {
        clearButton.dataset.ready = "true";

        clearButton.addEventListener("click", () => {
            if (!confirm("Clear Julieth's conversation history?")) return;

            data.messages = [];
            saveData();

            const container = $("julieth-messages");

            if (container) container.innerHTML = "";

            notify("Chat history cleared.");
        });
    }

    const webSearch = $("julieth-web-search");

    if (webSearch && !webSearch.dataset.ready) {
        webSearch.dataset.ready = "true";

        webSearch.addEventListener("click", () => {
            notify("Online search will be available after connecting Julieth to a secure backend.");
        });
    }

    const fileButton = $("julieth-file");

    if (fileButton && !fileButton.dataset.ready) {
        fileButton.dataset.ready = "true";

        fileButton.addEventListener("click", () => {
            notify("File analysis requires the full AI connection.");
        });
    }

    const imageButton = $("julieth-image-upload");

    if (imageButton && !imageButton.dataset.ready) {
        imageButton.dataset.ready = "true";

        imageButton.addEventListener("click", () => {
            notify("Image analysis requires the full AI connection.");
        });
    }

    const videoButton = $("julieth-video");

    if (videoButton && !videoButton.dataset.ready) {
        videoButton.dataset.ready = "true";

        videoButton.addEventListener("click", () => {
            notify("Video analysis requires the full AI connection.");
        });
    }

    const voiceButton = $("julieth-voice");

    if (voiceButton && !voiceButton.dataset.ready) {
        voiceButton.dataset.ready = "true";

        voiceButton.addEventListener("click", () => {
            notify("Voice conversations require the full AI connection.");
        });
    }
}

/* =====================================================
   END OF JULIETH AI SECTION
   ===================================================== */

/* =====================================================
   16. SECURITY CENTER
   ===================================================== */

function renderSecurity() {
    const eventsContainer = $("security-events");

    if (eventsContainer) {
        eventsContainer.innerHTML = data.securityEvents.length
            ? data.securityEvents.slice(0, 50).map(event => `
                <div class="security-event">
                    <strong>${escapeHTML(event.type || "Activity")}</strong>
                    <p>${escapeHTML(event.description || event.message || "Activity recorded")}</p>
                    <small>${escapeHTML(event.date || "")}</small>
                </div>
            `).join("")
            : "<p>No security events recorded.</p>";
    }

    if ($("security-status")) {
        $("security-status").textContent = "Local protection active";
    }

    if ($("blocked-attempts")) {
        $("blocked-attempts").textContent = "0";
    }

    if ($("security-log")) {
        $("security-log").textContent =
            `${data.securityEvents.length} activities recorded`;
    }
}

/* =====================================================
   17. OWNER CONSOLE - LOCAL DEMO
   ===================================================== */

function renderOwnerConsole() {
    const totalUsers = $("admin-total-users");
    const activeUsers = $("admin-active-users");
    const newUsers = $("admin-new-users");
    const errors = $("admin-system-errors");

    if (totalUsers) totalUsers.textContent = "1";
    if (activeUsers) activeUsers.textContent = "1";
    if (newUsers) newUsers.textContent = "1";
    if (errors) errors.textContent = "0";

    if ($("admin-business-records")) {
        $("admin-business-records").textContent =
            String(data.products.length);
    }

    if ($("admin-storage-used")) {
        const bytes = new Blob([JSON.stringify(data)]).size;

        $("admin-storage-used").textContent =
            `${(bytes / 1024).toFixed(2)} KB`;
    }

    if ($("admin-ai-requests")) {
        $("admin-ai-requests").textContent =
            String(data.messages.length);
    }

    if ($("admin-security-status")) {
        $("admin-security-status").textContent =
            "Local demo security";
    }

    const usersTable = $("admin-users-table");

    if (usersTable) {
        usersTable.innerHTML = `
            <tr>
                <td>Local Demo User</td>
                <td>Local</td>
                <td>Active</td>
            </tr>
        `;
    }

    const activityTable = $("admin-activity-table");

    if (activityTable) {
        activityTable.innerHTML = data.securityEvents.length
            ? data.securityEvents.slice(0, 10).map(event => `
                <tr>
                    <td>${escapeHTML(event.date || "")}</td>
                    <td>${escapeHTML(event.description || event.message || "")}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="2">No activities yet.</td></tr>`;
    }

    if ($("admin-usage-chart")) {
        $("admin-usage-chart").textContent =
            "Usage information will be available with a connected backend.";
    }
}

function setupOwnerConsole() {
    const announcementForm = $("admin-announcement-form");

    if (announcementForm && !announcementForm.dataset.ready) {
        announcementForm.dataset.ready = "true";

        announcementForm.addEventListener("submit", event => {
            event.preventDefault();

            const message = $("admin-announcement")?.value.trim();

            if (!message) {
                notify("Enter an announcement first.", "error");
                return;
            }

            data.announcements.unshift({
                id: makeId(),
                message,
                date: new Date().toISOString()
            });

            if (!saveData()) {
                data.announcements.shift();
                return;
            }

            announcementForm.reset();

            notify("Announcement saved locally.");
            renderOwnerConsole();
        });
    }

    const saveFeatures = $("admin-save-features");

    if (saveFeatures && !saveFeatures.dataset.ready) {
        saveFeatures.dataset.ready = "true";

        saveFeatures.addEventListener("click", () => {
            data.settings.features = {
                ai: $("admin-feature-ai")?.checked ?? true,
                reports: $("admin-feature-reports")?.checked ?? true,
                inventory: $("admin-feature-inventory")?.checked ?? true,
                backup: $("admin-feature-backup")?.checked ?? true
            };

            if (saveData()) {
                notify("Feature preferences saved locally.");
            }
        });
    }

    const saveSystem = $("admin-save-system");

    if (saveSystem && !saveSystem.dataset.ready) {
        saveSystem.dataset.ready = "true";

        saveSystem.addEventListener("click", () => {
            data.settings.appName =
                $("admin-app-name")?.value.trim() || "BizFlow";

            data.settings.maintenanceMode =
                $("admin-maintenance")?.checked ?? false;

            if (saveData()) {
                notify("System settings saved locally.");
            }
        });
    }
}

/* =====================================================
   END OF SECURITY AND OWNER CONSOLE
   ===================================================== */

/* =====================================================
   18. SETTINGS MANAGEMENT
   ===================================================== */

function setupSettings() {
    const form = $("settings-form");

    if (form && !form.dataset.ready) {
        form.dataset.ready = "true";

        form.addEventListener("submit", event => {
            event.preventDefault();

            const businessName = $("business-name")?.value.trim();

            if (!businessName) {
                notify("Enter your business name.", "error");
                return;
            }

            data.settings.businessName = businessName;
            data.settings.currency =
                $("business-currency")?.value || "TZS";

            if (saveData()) {
                if ($("sidebar-business-name")) {
                    $("sidebar-business-name").textContent = businessName;
                }

                notify("Business settings saved.");
            }
        });
    }

    const themeButton = $("theme-toggle");

    if (themeButton && !themeButton.dataset.ready) {
        themeButton.dataset.ready = "true";

        themeButton.addEventListener("click", () => {
            document.body.classList.toggle("dark-mode");

            data.settings.darkMode =
                document.body.classList.contains("dark-mode");

            saveData();
        });
    }

    const exportButton = $("export-data");

    if (exportButton && !exportButton.dataset.ready) {
        exportButton.dataset.ready = "true";
        exportButton.addEventListener("click", exportBackup);
    }

    const importInput = $("import-data");

    if (importInput && !importInput.dataset.ready) {
        importInput.dataset.ready = "true";

        importInput.addEventListener("change", importBackup);
    }

    const signOut = $("account-signout");

    if (signOut && !signOut.dataset.ready) {
        signOut.dataset.ready = "true";

        signOut.addEventListener("click", () => {
            notify("This local demo does not have online accounts or sign-in.");
        });
    }
}

/* =====================================================
   19. BACKUP EXPORT
   ===================================================== */

function exportBackup() {
    try {
        const backup = {
            application: "BizFlow",
            version: "2.0",
            exportedAt: new Date().toISOString(),
            data
        };

        const blob = new Blob(
            [JSON.stringify(backup, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `bizflow-backup-${today()}.json`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        notify("Backup downloaded successfully.");
    } catch (error) {
        console.error(error);
        notify("Could not export backup.", "error");
    }
}

/* =====================================================
   20. BACKUP IMPORT
   ===================================================== */

function importBackup(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            const imported = parsed.data || parsed;

            const requiredArrays = [
                "products",
                "sales",
                "purchases",
                "expenses",
                "customers",
                "suppliers",
                "messages",
                "securityEvents",
                "announcements"
            ];

            for (const key of requiredArrays) {
                if (
                    imported[key] !== undefined &&
                    !Array.isArray(imported[key])
                ) {
                    throw new Error(`Invalid backup section: ${key}`);
                }
            }

            if (!confirm(
                "Importing this backup will replace the current BizFlow records. Continue?"
            )) {
                return;
            }

            const previousData = data;

            data = {
                ...structuredClone(defaultData),
                ...imported,
                settings: {
                    ...defaultData.settings,
                    ...(imported.settings || {}),
                    features: {
                        ...defaultData.settings.features,
                        ...(imported.settings?.features || {})
                    }
                }
            };

            if (!saveData()) {
                data = previousData;
                return;
            }

            location.reload();

        } catch (error) {
            console.error(error);
            notify("Invalid or damaged backup file.", "error");
        } finally {
            event.target.value = "";
        }
    };

    reader.onerror = () => {
        notify("Could not read the backup file.", "error");
        event.target.value = "";
    };

    reader.readAsText(file);
}

/* =====================================================
   END OF SETTINGS AND BACKUP SECTION
   ===================================================== */

/* =====================================================
   21. SEASONAL THEMES
   ===================================================== */

function getEasterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(year, month - 1, day);
}

function getAutomaticSeason() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();

    if (month === 12 && day === 9) return "independence";
    if (month === 12 && day >= 20 && day <= 26) return "christmas";
    if ((month === 12 && day >= 27) || (month === 1 && day <= 2)) {
        return "newyear";
    }
    if (month === 2 && day === 14) return "valentine";
    if (month === 10 && day === 31) return "halloween";
    if (month === 4 && day === 26) return "union";

    const easter = getEasterDate(year);
    const difference = Math.round(
        (now - easter) / (1000 * 60 * 60 * 24)
    );

    if (difference >= -2 && difference <= 1) return "easter";

    // Eid dates vary according to the lunar calendar.
    // Choose Eid manually in Settings.
    return "none";
}

const seasonalDetails = {
    christmas: {
        title: "Christmas Celebration",
        message: "Celebrate the season with BizFlow!",
        decorations: ["🎄", "🎅", "🎁", "❄️", "⭐", "🛷"]
    },
    newyear: {
        title: "Happy New Year!",
        message: "A fresh year and new business opportunities!",
        decorations: ["🎆", "🎉", "✨", "🥂", "⭐"]
    },
    valentine: {
        title: "Valentine's Celebration",
        message: "Sharing appreciation and kindness this season.",
        decorations: ["❤️", "💗", "🌹", "💝", "💕"]
    },
    halloween: {
        title: "Halloween Season",
        message: "A little spooky fun for your business!",
        decorations: ["🎃", "👻", "🦇", "🕸️", "🕷️"]
    },
    eid: {
        title: "Eid Mubarak",
        message: "Wishing you peace and happiness.",
        decorations: ["🌙", "⭐", "🕌", "✨", "💚"]
    },
    easter: {
        title: "Happy Easter",
        message: "Wishing you a joyful Easter celebration.",
        decorations: ["🐣", "🐰", "🥚", "🌷", "🌸"]
    },
    union: {
        title: "Happy Union Day",
        message: "Celebrating unity and togetherness in Tanzania.",
        decorations: ["🇹🇿", "🌿", "⭐", "🎉"]
    },
    independence: {
        title: "Happy Independence Day",
        message: "Celebrating Tanzania's Independence Day!",
        decorations: ["🇹🇿", "🎉", "⭐", "🌿"]
    },
    none: {
        title: "",
        message: "",
        decorations: []
    }
};

function clearSeasonalDecorations() {
    const container = $("seasonal-effects");

    if (container) {
        container.innerHTML = "";
    }

    document.body.classList.remove(
        "theme-christmas",
        "theme-newyear",
        "theme-valentine",
        "theme-halloween",
        "theme-eid",
        "theme-easter",
        "theme-union",
        "theme-independence"
    );
}

function applySeasonalTheme() {
    clearSeasonalDecorations();

    const mode = data.settings.seasonalMode || "automatic";
    let theme = "none";

    if (mode === "manual") {
        theme = data.settings.seasonalTheme || "none";
        if (theme === "auto") theme = "none";
    } else if (mode === "automatic") {
        theme = getAutomaticSeason();
    }

    if (mode === "off") {
        theme = "none";
    }

    if (!seasonalDetails[theme]) {
        theme = "none";
    }

    if (theme === "none") {
        if ($("seasonal-banner")) {
            $("seasonal-banner").hidden = true;
        }
        return;
    }

    document.body.classList.add(`theme-${theme}`);

    const details = seasonalDetails[theme];

    if ($("seasonal-icon")) {
        $("seasonal-icon").textContent = details.decorations[0] || "✨";
    }

    if ($("seasonal-title")) {
        $("seasonal-title").textContent = details.title;
    }

    if ($("seasonal-message")) {
        $("seasonal-message").textContent = details.message;
    }

    if ($("seasonal-banner")) {
        $("seasonal-banner").hidden = false;
    }

    const container = $("seasonal-effects");

    if (container) {
        details.decorations.forEach((decoration, index) => {
            const item = document.createElement("span");

            item.className = "seasonal-decoration";
            item.textContent = decoration;

            item.style.left = `${8 + index * 16}%`;
            item.style.animationDelay = `${index * 0.7}s`;

            container.appendChild(item);
        });
    }
}

function setupSeasonalThemes() {
    const modeSelect = $("seasonal-mode");
    const themeSelect = $("seasonal-theme");
    const saveButton = $("save-seasonal-settings");

    if (modeSelect) {
        modeSelect.value = data.settings.seasonalMode || "automatic";
    }

    if (themeSelect) {
        themeSelect.value = data.settings.seasonalTheme || "auto";
    }

    if (saveButton && !saveButton.dataset.ready) {
        saveButton.dataset.ready = "true";

        saveButton.addEventListener("click", () => {
            data.settings.seasonalMode =
                modeSelect?.value || "automatic";

            data.settings.seasonalTheme =
                themeSelect?.value || "auto";

            if (saveData()) {
                applySeasonalTheme();
                notify("Seasonal appearance updated.");
            }
        });
    }

    const dismissButton = $("dismiss-seasonal");

    if (dismissButton && !dismissButton.dataset.ready) {
        dismissButton.dataset.ready = "true";

        dismissButton.addEventListener("click", () => {
            if ($("seasonal-banner")) {
                $("seasonal-banner").hidden = true;
            }
        });
    }

    applySeasonalTheme();
}

/* =====================================================
   END OF SEASONAL THEMES
   ===================================================== */

/* =====================================================
   22. FINAL APPLICATION CONNECTION
   ===================================================== */

function restoreJuliethChat() {
    const container = $("julieth-messages");

    if (!container) return;

    container.innerHTML = "";

    data.messages.forEach(message => {
        const element = document.createElement("div");

        element.className =
            message.sender === "user"
                ? "chat-message user-message"
                : "chat-message ai-message";

        element.textContent = message.message || "";
        container.appendChild(element);
    });

    container.scrollTop = container.scrollHeight;
}

function setupDashboardControls() {
    const period = $("dashboard-period");

    if (period && !period.dataset.ready) {
        period.dataset.ready = "true";

        period.addEventListener("change", () => {
            const custom = $("custom-dashboard-dates");

            if (custom) {
                custom.hidden = period.value !== "custom";
            }

            renderDashboard();
        });
    }

    ["dashboard-start", "dashboard-end"].forEach(id => {
        const input = $(id);

        if (input && !input.dataset.ready) {
            input.dataset.ready = "true";
            input.addEventListener("change", renderDashboard);
        }
    });
}

function setupNotificationButton() {
    const button = $("notification-button");

    if (!button || button.dataset.ready) return;

    button.dataset.ready = "true";

    button.addEventListener("click", () => {
        const lowStock = data.products.filter(product =>
            (Number(product.stock) || 0) <= 5
        );

        if (lowStock.length) {
            notify(
                `${lowStock.length} product(s) have low stock.`,
                "error"
            );
        } else {
            notify("You have no low-stock alerts.");
        }
    });
}

function connectApplication() {
    setupInventoryForm();
    setupInventoryActions();

    setupSalesForm();
    setupPurchasesForm();
    setupExpensesForm();

    setupCustomerForm();
    setupSupplierForm();
    setupContactActions();

    setupReports();
    setupDailyReport();
    setupCalculator();

    setupJulieth();
    setupOwnerConsole();
    setupSettings();

    setupSeasonalThemes();
    setupDashboardControls();
    setupNotificationButton();

    renderInventory();
    renderSales();
    renderPurchases();
    renderExpenses();

    renderCustomers();
    renderSuppliers();

    renderSecurity();
    renderOwnerConsole();
    renderReports();

    restoreJuliethChat();

    updateDashboard();
}

let bizflowInitialized = false;

function startBizFlow() {
    if (bizflowInitialized) return;

    bizflowInitialized = true;

    initializeApplication();
    connectApplication();

    console.log("BizFlow is ready.");
}
// Register BizFlow service worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => {
                console.log("BizFlow service worker registered.");
            })
            .catch(error => {
                console.error("Service worker registration failed:", error);
            });
    });
}


if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startBizFlow, {
        once: true
    });
} else {
    startBizFlow();
}

/* =====================================================
   END OF BIZFLOW VERSION 2.0
   ===================================================== */
