let currentScreen = localStorage.getItem("currentScreen") || "welcome"
let currentAction = localStorage.getItem("currentAction") || null
const app = document.getElementById("app")

const seedData = {
    company: "Demo Trading Ltd.",
    groups: [
        { id: 1, name: "Assets", type: "Primary" },
        { id: 2, name: "Liabilities", type: "Primary" },
        { id: 3, name: "Incomes", type: "Primary" },
        { id: 4, name: "Expenses", type: "Primary" },
        { id: 5, name: "Equity", type: "Primary" }
    ],
    ledgers: [
        { id: 1, name: "Cash", group: "Assets", openingBalance: 0 },
        { id: 2, name: "Debtors", group: "Assets", openingBalance: 0 },
        { id: 3, name: "Bank", group: "Assets", openingBalance: 0 },
        { id: 4, name: "Creditors", group: "Liabilities", openingBalance: 0 },
        { id: 5, name: "Capital", group: "Equity", openingBalance: 0 },
        { id: 6, name: "Misc. Incomes", group: "Incomes", openingBalance: 0 },
        { id: 7, name: "Misc. Expenses", group: "Expenses", openingBalance: 0 }
    ],
    vouchers: []
}

function cloneSeedData() {
    return typeof structuredClone === "function"
        ? structuredClone(seedData)
        : JSON.parse(JSON.stringify(seedData))
}

function getErpData() {
    try {
        const raw = localStorage.getItem("erp_data")
        if (!raw) return cloneSeedData()
        const parsed = JSON.parse(raw)
        return parsed && typeof parsed === "object" ? parsed : cloneSeedData()
    } catch {
        return cloneSeedData()
    }
}

function getLedgerBalances(erpData) {
    const balances = {}

    for (const ledger of erpData.ledgers || []) {
        balances[ledger.id] = {
            id: ledger.id,
            name: ledger.name,
            group: ledger.group,
            openingBalance: Number(ledger.openingBalance) || 0,
            debit: 0,
            credit: 0,
            closingBalance: Number(ledger.openingBalance) || 0
        }
    }

    for (const voucher of erpData.vouchers || []) {
        const amount = Number(voucher.amount) || 0

        if (balances[voucher.debitLedgerId]) {
            balances[voucher.debitLedgerId].debit += amount
        }

        if (balances[voucher.creditLedgerId]) {
            balances[voucher.creditLedgerId].credit += amount
        }
    }

    for (const id of Object.keys(balances)) {
        const entry = balances[id]
        entry.closingBalance = entry.openingBalance + entry.debit - entry.credit
    }

    return Object.values(balances)
}

function setScreen(screen) {
    currentScreen = screen
    localStorage.setItem("currentScreen", currentScreen)
}

function setAction(action) {
    currentAction = action
    if (action) {
        localStorage.setItem("currentAction", action)
    } else {
        localStorage.removeItem("currentAction")
    }
}

function initializeApp() {
    if (!localStorage.getItem("erp_data")) {
        localStorage.setItem("erp_data", JSON.stringify(cloneSeedData()))
    }
}

function getRandomPreviousMonthDate(monthsBackMax = 6) {
    const now = new Date()
    const monthsAgo = Math.floor(Math.random() * monthsBackMax) + 1
    const targetYearMonth = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1)
    const year = targetYearMonth.getFullYear()
    const month = targetYearMonth.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const day = Math.floor(Math.random() * daysInMonth) + 1

    const yyyy = String(year)
    const mm = String(month + 1).padStart(2, "0")
    const dd = String(day).padStart(2, "0")
    return `${yyyy}-${mm}-${dd}`
}

function loadSampleVouchers() {
    const currentData = getErpData()
    if (Array.isArray(currentData.vouchers) && currentData.vouchers.length > 0) {
        const ok = confirm("Replace existing vouchers with sample data?")
        if (!ok) return false
    }

    const baseTime = Date.now()
    const entries = [
        { debitLedgerId: 1, debitLedgerName: "Cash", creditLedgerId: 5, creditLedgerName: "Capital", amount: 100000, narration: "Initial owner capital introduced in cash" },
        { debitLedgerId: 3, debitLedgerName: "Bank", creditLedgerId: 1, creditLedgerName: "Cash", amount: 40000, narration: "Cash deposited into company bank account" },
        { debitLedgerId: 2, debitLedgerName: "Debtors", creditLedgerId: 6, creditLedgerName: "Misc. Incomes", amount: 25000, narration: "Consulting service income billed on credit" },
        { debitLedgerId: 7, debitLedgerName: "Misc. Expenses", creditLedgerId: 1, creditLedgerName: "Cash", amount: 6500, narration: "Office supplies and petty cash expenses" },
        { debitLedgerId: 1, debitLedgerName: "Cash", creditLedgerId: 2, creditLedgerName: "Debtors", amount: 15000, narration: "Cash collected from credit customer" },
        { debitLedgerId: 2, debitLedgerName: "Debtors", creditLedgerId: 4, creditLedgerName: "Creditors", amount: 8000, narration: "Vendor advance/settlement adjusted via debtor" },
        { debitLedgerId: 7, debitLedgerName: "Misc. Expenses", creditLedgerId: 3, creditLedgerName: "Bank", amount: 12000, narration: "Monthly rent and utility paid by bank transfer" },
        { debitLedgerId: 3, debitLedgerName: "Bank", creditLedgerId: 6, creditLedgerName: "Misc. Incomes", amount: 9500, narration: "Miscellaneous service fee received in bank" },
        { debitLedgerId: 4, debitLedgerName: "Creditors", creditLedgerId: 3, creditLedgerName: "Bank", amount: 5000, narration: "Partial payment to supplier from bank" },
        { debitLedgerId: 5, debitLedgerName: "Capital", creditLedgerId: 4, creditLedgerName: "Creditors", amount: 10000, narration: "Capitalized liability balance with creditor" }
    ]

    currentData.vouchers = entries.map((entry, index) => ({
        id: baseTime + index + 1,
        date: getRandomPreviousMonthDate(6),
        ...entry
    }))

    localStorage.setItem("erp_data", JSON.stringify(currentData))
    return true
}

function renderWelcome() {
    app.innerHTML = `<p>This is a demo ERP to showcase my accounting understanding and basic programming capabilities.</p>
        <br>
        <p>Following things are already done when you click Start button:</p>
        <br>
        <ul class="list-disc pl-10">
            <li>A new company named "Demo Trading Ltd." is created.</li>
            <li>
                Five primary groups are created. Which are:<ol class="list-decimal pl-10">
                    <li>Assets</li>
                    <li>Liabilities</li>
                    <li>Incomes</li>
                    <li>Expenses</li>
                    <li>Equity</li>
                </ol>
            </li>
            <li>
                Some basic Ledgers/Accounts are also created as follows:<ol class="list-decimal pl-10">
                    <li>Cash <span class="italic">(Assets)</span></li>
                    <li>Debtors <span class="italic">(Assets)</span></li>
                    <li>Bank <span class="italic">(Assets)</span></li>
                    <li>Creditors <span class="italic">(Liabilities)</span></li>
                    <li>Capital <span class="italic">(Equity)</span></li>
                    <li>Misc. Incomes <span class="italic">(Incomes)</span></li>
                    <li>Misc. Expenses <span class="italic">(Expenses)</span></li>
                </ol>
            </li>
        </ul>
        <br>
        <p>To test the ERP, vouchers can be created manually or loaded as sample vouchers from the gateway.</p>
        <p>After creating or loading vouchers, reports can be generated.</p>
        <br>
        <button id="startBtn" type="button" class="px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer">Start</button>`

    document.getElementById("startBtn").addEventListener("click", () => {
        initializeApp()
        setScreen("gateway")
        render()
    })
}

function renderGateway() {
    const erpData = getErpData()
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    app.innerHTML = `<div id="gatewayScreen">
            <p>Company Name: ${erpData.company}</p>
            <br>
            <p class="font-bold text-blue-800">Transactions:</p>
            <br>
            <p class="indent-8"><button id="vouchersBtn" type="button" class="${btnClasses}">Vouchers</button></p>
            <p class="indent-8 mt-2"><button id="voucherRegisterBtn" type="button" class="${btnClasses}">Voucher Register</button></p>
            <p class="indent-8 mt-2"><button id="loadSampleVouchersBtn" type="button" class="${btnClasses}">Load Sample Vouchers</button></p>
            <br>
            <p class="font-bold text-blue-800">Reports:</p>
            <br>
            <p class="indent-8"><button id="trialBalanceBtn" type="button" class="${btnClasses}">Trial Balance</button></p>
            <p class="indent-8 mt-2"><button id="balanceSheetBtn" type="button" class="${btnClasses}">Balance Sheet</button></p>
            <p class="indent-8 mt-2"><button id="profitLossBtn" type="button" class="${btnClasses}">Profit & Loss</button></p>
            <br>
            <br>
            <br>
            <br>
            <p class="indent-8"><button id="deleteCompanyBtn" type="button" class="${btnClasses}">Delete Company / Reset</button></p>
        </div>`

    document.getElementById("gatewayScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "vouchersBtn") {
            setScreen("voucherEntry")
            render()
        } else if (btn.id === "voucherRegisterBtn") {
            setScreen("voucherRegister")
            render()
        } else if (btn.id === "loadSampleVouchersBtn") {
            const loaded = loadSampleVouchers()
            if (loaded) {
                alert("Sample vouchers loaded!")
                render()
            }
        } else if (btn.id === "trialBalanceBtn") {
            setScreen("trialBalance")
            render()
        } else if (btn.id === "balanceSheetBtn") {
            setScreen("balanceSheet")
            render()
        } else if (btn.id === "profitLossBtn") {
            setScreen("profitLoss")
            render()
        } else if (btn.id === "deleteCompanyBtn") {
            setAction("deleteCompany")
            setScreen("confirmation")
            render()
        }
    })
}

function renderConfirmation() {
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    app.innerHTML = `<div id="confirmationScreen">
            <p class="font-bold text-blue-800">Delete company?</p>
            <br>
            <p>This will delete company data and vouchers.</p>
            <br>
            <div class="indent-8 space-x-3">
                <button id="confirmYesBtn" type="button" class="${btnClasses}">Yes</button>
                <button id="confirmNoBtn" type="button" class="${btnClasses}">No</button>
            </div>
        </div>`

    document.getElementById("confirmationScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "confirmYesBtn" && currentAction === "deleteCompany") {
            localStorage.removeItem("erp_data")
            setAction(null)
            setScreen("welcome")
            render()
        } else if (btn.id === "confirmNoBtn") {
            setAction(null)
            setScreen("gateway")
            render()
        }
    })
}

function voucherEntry() {
    const erpData = getErpData()
    const ledgers = erpData.ledgers || []
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"
    const today = new Date().toISOString().split("T")[0]

    const ledgerOptions = ledgers.map(ledger => `<option value="${ledger.id}">${ledger.name} (${ledger.group})</option>`).join("")

    app.innerHTML = `<div id="voucherScreen">
            <p class="font-bold text-blue-800">Voucher Entry</p>
            <br>
            <form id="voucherForm" class="space-y-4 max-w-md">
                <div>
                    <label for="voucherDate" class="block font-medium mb-1">Date</label>
                    <input id="voucherDate" name="date" type="date" value="${today}" class="w-full px-3 py-1.5 rounded bg-white text-gray-900">
                </div>
                <div>
                    <label for="debitLedger" class="block font-medium mb-1">Debit Account (Dr)</label>
                    <select id="debitLedger" name="debitLedger" class="w-full px-3 py-1.5 rounded bg-white text-gray-900">
                        <option value="">-- Select Debit Ledger --</option>
                        ${ledgerOptions}
                    </select>
                </div>
                <div>
                    <label for="creditLedger" class="block font-medium mb-1">Credit Account (Cr)</label>
                    <select id="creditLedger" name="creditLedger" class="w-full px-3 py-1.5 rounded bg-white text-gray-900">
                        <option value="">-- Select Credit Ledger --</option>
                        ${ledgerOptions}
                    </select>
                </div>
                <div>
                    <label for="voucherAmount" class="block font-medium mb-1">Amount</label>
                    <input id="voucherAmount" name="amount" type="number" step="0.01" min="0.01" placeholder="0.00" class="w-full px-3 py-1.5 rounded bg-white text-gray-900">
                </div>
                <div>
                    <label for="voucherNarration" class="block font-medium mb-1">Narration</label>
                    <input id="voucherNarration" name="narration" type="text" placeholder="Enter narration" class="w-full px-3 py-1.5 rounded bg-white text-gray-900">
                </div>
                <div class="pt-2 space-x-3">
                    <button type="submit" class="${btnClasses}">Save Voucher</button>
                    <button id="backBtn" type="button" class="${btnClasses}">Back</button>
                </div>
            </form>
        </div>`

    document.getElementById("voucherScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "backBtn") {
            setScreen("gateway")
            render()
        }
    })

    document.getElementById("voucherForm").addEventListener("submit", (e) => {
        e.preventDefault()

        const date = document.getElementById("voucherDate").value
        const debitId = Number(document.getElementById("debitLedger").value)
        const creditId = Number(document.getElementById("creditLedger").value)
        const amount = parseFloat(document.getElementById("voucherAmount").value)
        const narration = document.getElementById("voucherNarration").value.trim()

        if (!date) {
            alert("Please select a voucher date.")
            return
        }

        if (!debitId || !creditId) {
            alert("Please select both Debit and Credit accounts.")
            return
        }

        if (debitId === creditId) {
            alert("Debit and Credit accounts cannot be the same.")
            return
        }

        if (!amount || amount <= 0) {
            alert("Please enter a valid amount greater than 0.")
            return
        }

        if (!narration) {
            alert("Please enter a narration.")
            return
        }

        const currentData = getErpData()
        const debitLedgerObj = (currentData.ledgers || []).find(l => l.id === debitId)
        const creditLedgerObj = (currentData.ledgers || []).find(l => l.id === creditId)

        currentData.vouchers = currentData.vouchers || []
        currentData.vouchers.push({
            id: Date.now(),
            date,
            debitLedgerId: debitId,
            debitLedgerName: debitLedgerObj ? debitLedgerObj.name : "",
            creditLedgerId: creditId,
            creditLedgerName: creditLedgerObj ? creditLedgerObj.name : "",
            amount,
            narration
        })

        localStorage.setItem("erp_data", JSON.stringify(currentData))
        alert("Voucher saved!")
        setScreen("gateway")
        render()
    })
}

function renderVoucherRegister() {
    const erpData = getErpData()
    const vouchers = [...(erpData.vouchers || [])].sort((a, b) =>
        (a.date || "").localeCompare(b.date || "") || (Number(a.id) || 0) - (Number(b.id) || 0)
    )
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    let totalAmount = 0

    const rows = vouchers.map(voucher => {
        const amount = Number(voucher.amount) || 0
        totalAmount += amount

        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${voucher.date || "-"}</td>
            <td class="border border-gray-300 px-3 py-1.5">${voucher.debitLedgerName || voucher.debitLedgerId}</td>
            <td class="border border-gray-300 px-3 py-1.5">${voucher.creditLedgerName || voucher.creditLedgerId}</td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${amount.toFixed(2)}</td>
            <td class="border border-gray-300 px-3 py-1.5">${voucher.narration || "-"}</td>
        </tr>`
    }).join("")

    app.innerHTML = `<div id="voucherRegisterScreen">
            <p class="font-bold text-blue-800">Voucher Register - ${erpData.company}</p>
            <br>
            <table class="border-collapse border border-gray-300 w-full max-w-4xl bg-white text-gray-900">
                <thead>
                    <tr class="bg-gray-100">
                        <th class="border border-gray-300 px-3 py-1.5 text-left">Date</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-left">Debit Account (Dr)</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-left">Credit Account (Cr)</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-right">Amount</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-left">Narration</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows || `<tr><td colspan="5" class="border border-gray-300 px-3 py-1.5 text-gray-500">No vouchers recorded yet.</td></tr>`}
                </tbody>
                <tfoot>
                    <tr class="font-bold bg-gray-100">
                        <td colspan="3" class="border border-gray-300 px-3 py-1.5">Total</td>
                        <td class="border border-gray-300 px-3 py-1.5 text-right">${totalAmount.toFixed(2)}</td>
                        <td class="border border-gray-300 px-3 py-1.5"></td>
                    </tr>
                </tfoot>
            </table>
            <br>
            <button id="backBtn" type="button" class="${btnClasses}">Back</button>
        </div>`

    document.getElementById("voucherRegisterScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "backBtn") {
            setScreen("gateway")
            render()
        }
    })
}

function renderTrialBalance() {
    const erpData = getErpData()
    const ledgerBalances = getLedgerBalances(erpData)
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    let totalDebit = 0
    let totalCredit = 0

    const rows = ledgerBalances.map(item => {
        const drAmount = item.closingBalance > 0 ? item.closingBalance : 0
        const crAmount = item.closingBalance < 0 ? Math.abs(item.closingBalance) : 0

        totalDebit += drAmount
        totalCredit += crAmount

        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${item.name} <span class="italic text-gray-500">(${item.group})</span></td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${drAmount > 0 ? drAmount.toFixed(2) : "-"}</td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${crAmount > 0 ? crAmount.toFixed(2) : "-"}</td>
        </tr>`
    }).join("")

    app.innerHTML = `<div id="trialBalanceScreen">
            <p class="font-bold text-blue-800">Trial Balance - ${erpData.company}</p>
            <br>
            <table class="border-collapse border border-gray-300 w-full max-w-2xl bg-white text-gray-900">
                <thead>
                    <tr class="bg-gray-100">
                        <th class="border border-gray-300 px-3 py-1.5 text-left">Account / Ledger</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-right">Debit (Dr)</th>
                        <th class="border border-gray-300 px-3 py-1.5 text-right">Credit (Cr)</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows}
                </tbody>
                <tfoot>
                    <tr class="font-bold bg-gray-100">
                        <td class="border border-gray-300 px-3 py-1.5">Total</td>
                        <td class="border border-gray-300 px-3 py-1.5 text-right">${totalDebit.toFixed(2)}</td>
                        <td class="border border-gray-300 px-3 py-1.5 text-right">${totalCredit.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <br>
            <button id="backBtn" type="button" class="${btnClasses}">Back</button>
        </div>`

    document.getElementById("trialBalanceScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "backBtn") {
            setScreen("gateway")
            render()
        }
    })
}

function renderBalanceSheet() {
    const erpData = getErpData()
    const ledgerBalances = getLedgerBalances(erpData)
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    let totalIncome = 0
    let totalExpense = 0

    for (const item of ledgerBalances) {
        if (item.group === "Incomes") {
            totalIncome += -item.closingBalance
        } else if (item.group === "Expenses") {
            totalExpense += item.closingBalance
        }
    }

    const netProfitOrLoss = totalIncome - totalExpense

    const assetItems = ledgerBalances.filter(item => item.group === "Assets")
    const liabilityAndEquityItems = ledgerBalances.filter(
        item => item.group === "Liabilities" || item.group === "Equity"
    )

    let totalAssets = 0
    const assetRows = assetItems.map(item => {
        const amount = item.closingBalance
        totalAssets += amount
        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${item.name}</td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${amount.toFixed(2)}</td>
        </tr>`
    }).join("")

    let totalLiabilitiesAndEquity = 0
    const liabEqRows = liabilityAndEquityItems.map(item => {
        const amount = -item.closingBalance
        totalLiabilitiesAndEquity += amount
        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${item.name} <span class="italic text-gray-500">(${item.group})</span></td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${amount.toFixed(2)}</td>
        </tr>`
    }).join("")

    const profitLossLabel = netProfitOrLoss >= 0 ? "Net Profit" : "Net Loss"
    totalLiabilitiesAndEquity += netProfitOrLoss

    const profitLossRow = `<tr>
        <td class="border border-gray-300 px-3 py-1.5 font-medium">${profitLossLabel}</td>
        <td class="border border-gray-300 px-3 py-1.5 text-right">${netProfitOrLoss.toFixed(2)}</td>
    </tr>`

    app.innerHTML = `<div id="balanceSheetScreen">
            <p class="font-bold text-blue-800">Balance Sheet - ${erpData.company}</p>
            <br>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div>
                    <p class="font-bold mb-2">Assets</p>
                    <table class="border-collapse border border-gray-300 w-full bg-white text-gray-900">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="border border-gray-300 px-3 py-1.5 text-left">Account</th>
                                <th class="border border-gray-300 px-3 py-1.5 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${assetRows || `<tr><td colspan="2" class="border border-gray-300 px-3 py-1.5 text-gray-500">No asset ledgers</td></tr>`}
                        </tbody>
                        <tfoot>
                            <tr class="font-bold bg-gray-100">
                                <td class="border border-gray-300 px-3 py-1.5">Total Assets</td>
                                <td class="border border-gray-300 px-3 py-1.5 text-right">${totalAssets.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                <div>
                    <p class="font-bold mb-2">Liabilities & Equity</p>
                    <table class="border-collapse border border-gray-300 w-full bg-white text-gray-900">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="border border-gray-300 px-3 py-1.5 text-left">Account</th>
                                <th class="border border-gray-300 px-3 py-1.5 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${liabEqRows}
                            ${profitLossRow}
                        </tbody>
                        <tfoot>
                            <tr class="font-bold bg-gray-100">
                                <td class="border border-gray-300 px-3 py-1.5">Total Liabilities & Equity</td>
                                <td class="border border-gray-300 px-3 py-1.5 text-right">${totalLiabilitiesAndEquity.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
            <br>
            <button id="backBtn" type="button" class="${btnClasses}">Back</button>
        </div>`

    document.getElementById("balanceSheetScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "backBtn") {
            setScreen("gateway")
            render()
        }
    })
}

function renderProfitLoss() {
    const erpData = getErpData()
    const ledgerBalances = getLedgerBalances(erpData)
    const btnClasses = "px-4 py-1.5 rounded border border-blue-800 bg-blue-800 text-white font-medium hover:bg-white hover:text-blue-800 cursor-pointer"

    const incomeItems = ledgerBalances.filter(item => item.group === "Incomes")
    const expenseItems = ledgerBalances.filter(item => item.group === "Expenses")

    let totalIncome = 0
    const incomeRows = incomeItems.map(item => {
        const amount = -item.closingBalance
        totalIncome += amount
        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${item.name}</td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${amount.toFixed(2)}</td>
        </tr>`
    }).join("")

    let totalExpense = 0
    const expenseRows = expenseItems.map(item => {
        const amount = item.closingBalance
        totalExpense += amount
        return `<tr>
            <td class="border border-gray-300 px-3 py-1.5">${item.name}</td>
            <td class="border border-gray-300 px-3 py-1.5 text-right">${amount.toFixed(2)}</td>
        </tr>`
    }).join("")

    const netProfitOrLoss = totalIncome - totalExpense
    const resultLabel = netProfitOrLoss >= 0 ? "Net Profit" : "Net Loss"
    const resultAmount = Math.abs(netProfitOrLoss)

    app.innerHTML = `<div id="profitLossScreen">
            <p class="font-bold text-blue-800">Profit & Loss - ${erpData.company}</p>
            <br>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                <div>
                    <p class="font-bold mb-2">Expenses</p>
                    <table class="border-collapse border border-gray-300 w-full bg-white text-gray-900">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="border border-gray-300 px-3 py-1.5 text-left">Account</th>
                                <th class="border border-gray-300 px-3 py-1.5 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${expenseRows || `<tr><td colspan="2" class="border border-gray-300 px-3 py-1.5 text-gray-500">No expense ledgers</td></tr>`}
                        </tbody>
                        <tfoot>
                            <tr class="font-bold bg-gray-100">
                                <td class="border border-gray-300 px-3 py-1.5">Total Expenses</td>
                                <td class="border border-gray-300 px-3 py-1.5 text-right">${totalExpense.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                <div>
                    <p class="font-bold mb-2">Incomes</p>
                    <table class="border-collapse border border-gray-300 w-full bg-white text-gray-900">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="border border-gray-300 px-3 py-1.5 text-left">Account</th>
                                <th class="border border-gray-300 px-3 py-1.5 text-right">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${incomeRows || `<tr><td colspan="2" class="border border-gray-300 px-3 py-1.5 text-gray-500">No income ledgers</td></tr>`}
                        </tbody>
                        <tfoot>
                            <tr class="font-bold bg-gray-100">
                                <td class="border border-gray-300 px-3 py-1.5">Total Incomes</td>
                                <td class="border border-gray-300 px-3 py-1.5 text-right">${totalIncome.toFixed(2)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
            <br>
            <p class="font-bold">${resultLabel}: ${resultAmount.toFixed(2)}</p>
            <br>
            <button id="backBtn" type="button" class="${btnClasses}">Back</button>
        </div>`

    document.getElementById("profitLossScreen").addEventListener("click", (e) => {
        const btn = e.target.closest("button")
        if (!btn) return

        if (btn.id === "backBtn") {
            setScreen("gateway")
            render()
        }
    })
}

const screens = {
    welcome: {
        render: renderWelcome
    },
    gateway: {
        render: renderGateway
    },
    confirmation: {
        render: renderConfirmation
    },
    voucherEntry: {
        render: voucherEntry
    },
    voucherRegister: {
        render: renderVoucherRegister
    },
    trialBalance: {
        render: renderTrialBalance
    },
    balanceSheet: {
        render: renderBalanceSheet
    },
    profitLoss: {
        render: renderProfitLoss
    }
}

function render() {
    const screen = screens[currentScreen] || screens.welcome
    screen.render()
}

render()