const OT_RATE = 100;

class Employee {
  constructor(id, name, basicPay, otHours) {
    this.empId = id;
    this.name = name;
    this.basicPay = basicPay;
    this.otHours = otHours;
  }

  setOTHours(ot) {
    if (ot < 0) {
      throw new Error("Invalid OT hours");
    }
    this.otHours = ot;
  }

  calculateGross() {
    return this.basicPay + this.otHours * OT_RATE;
  }

  calculateTax() {
    const gross = this.calculateGross();
    if (gross <= 30000) return gross * 0.05;
    if (gross <= 60000) return gross * 0.1;
    return gross * 0.15;
  }

  calculateNet() {
    return this.calculateGross() - this.calculateTax();
  }

  salarySlip() {
    return [
      "--- Salary Slip ---",
      `Emp ID: ${this.empId}`,
      `Name: ${this.name}`,
      `Basic Pay: ${formatMoney(this.basicPay)}`,
      `OT Hours: ${this.otHours}`,
      `Gross Pay: ${formatMoney(this.calculateGross())}`,
      `Tax: ${formatMoney(this.calculateTax())}`,
      `Net Pay: ${formatMoney(this.calculateNet())}`
    ].join("\n");
  }
}

class PayrollSystem {
  constructor() {
    this.employees = [];
  }

  findEmployeeIndex(id) {
    return this.employees.findIndex((e) => e.empId === id);
  }

  addEmployee(id, name, basicPay, otHours) {
    if (this.findEmployeeIndex(id) !== -1) {
      throw new Error("EmpID must be unique");
    }
    if (basicPay < 0 || otHours < 0) {
      throw new Error("Invalid input");
    }
    const emp = new Employee(id, name, basicPay, otHours);
    this.employees.push(emp);
    return emp;
  }

  updateOT(id, otHours) {
    const idx = this.findEmployeeIndex(id);
    if (idx === -1) throw new Error("Employee not found");
    this.employees[idx].setOTHours(otHours);
    return this.employees[idx];
  }

  generatePayslip(id) {
    const idx = this.findEmployeeIndex(id);
    if (idx === -1) throw new Error("Employee not found");
    return this.employees[idx].salarySlip();
  }

  totalPayout() {
    return this.employees.reduce((sum, e) => sum + e.calculateNet(), 0);
  }

  highestPaid() {
    if (this.employees.length === 0) return null;
    return this.employees.reduce((best, current) =>
      current.calculateNet() > best.calculateNet() ? current : best
    );
  }
}

const payroll = new PayrollSystem();

const dom = {
  empId: document.getElementById("empId"),
  name: document.getElementById("name"),
  basicPay: document.getElementById("basicPay"),
  otHours: document.getElementById("otHours"),
  addBtn: document.getElementById("addBtn"),
  updateOtBtn: document.getElementById("updateOtBtn"),
  clearBtn: document.getElementById("clearBtn"),
  payslipBtn: document.getElementById("payslipBtn"),
  totalBtn: document.getElementById("totalBtn"),
  highestBtn: document.getElementById("highestBtn"),
  seedBtn: document.getElementById("seedBtn"),
  output: document.getElementById("output"),
  toast: document.getElementById("toast"),
  tableBody: document.getElementById("tableBody"),
  countStat: document.getElementById("countStat"),
  payoutStat: document.getElementById("payoutStat"),
  highestStat: document.getElementById("highestStat")
};

function formatMoney(value) {
  return `Rs ${Number(value).toFixed(2)}`;
}

function getFormData(requireName = true) {
  const id = Number(dom.empId.value);
  const name = dom.name.value.trim();
  const basicPay = Number(dom.basicPay.value);
  const otHours = Number(dom.otHours.value);

  if (!Number.isInteger(id) || id <= 0) throw new Error("Enter a valid positive Emp ID");
  if (requireName && !name) throw new Error("Enter employee name");
  if (!Number.isFinite(basicPay) || basicPay < 0) throw new Error("Basic Pay cannot be negative");
  if (!Number.isInteger(otHours) || otHours < 0) throw new Error("OT hours must be 0 or more");

  return { id, name, basicPay, otHours };
}

function showMessage(msg, isError = false) {
  dom.toast.textContent = msg;
  dom.toast.style.color = isError ? "#cc3a5e" : "#0b7a75";
}

function clearForm() {
  dom.empId.value = "";
  dom.name.value = "";
  dom.basicPay.value = "";
  dom.otHours.value = "";
}

function renderStats() {
  dom.countStat.textContent = String(payroll.employees.length);
  dom.payoutStat.textContent = formatMoney(payroll.totalPayout());
  const highest = payroll.highestPaid();
  dom.highestStat.textContent = highest ? formatMoney(highest.calculateNet()) : "Rs 0.00";
}

function renderTable() {
  if (payroll.employees.length === 0) {
    dom.tableBody.innerHTML = '<tr><td colspan="5" class="muted">No records</td></tr>';
    return;
  }

  dom.tableBody.innerHTML = payroll.employees
    .map(
      (e) => `<tr>
        <td>${e.empId}</td>
        <td>${escapeHtml(e.name)}</td>
        <td>${formatMoney(e.basicPay)}</td>
        <td>${e.otHours}</td>
        <td>${formatMoney(e.calculateNet())}</td>
      </tr>`
    )
    .join("");
}

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function wireEvents() {
  dom.addBtn.addEventListener("click", () => {
    try {
      const { id, name, basicPay, otHours } = getFormData(true);
      payroll.addEmployee(id, name, basicPay, otHours);
      renderStats();
      renderTable();
      showMessage("Employee added successfully");
      dom.output.textContent = payroll.generatePayslip(id);
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  dom.updateOtBtn.addEventListener("click", () => {
    try {
      const { id, otHours } = getFormData(false);
      payroll.updateOT(id, otHours);
      renderStats();
      renderTable();
      showMessage("OT hours updated successfully");
      dom.output.textContent = payroll.generatePayslip(id);
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  dom.payslipBtn.addEventListener("click", () => {
    try {
      const id = Number(dom.empId.value);
      if (!Number.isInteger(id) || id <= 0) throw new Error("Enter a valid Emp ID");
      dom.output.textContent = payroll.generatePayslip(id);
      showMessage("Payslip generated");
    } catch (err) {
      showMessage(err.message, true);
    }
  });

  dom.totalBtn.addEventListener("click", () => {
    const total = payroll.totalPayout();
    dom.output.textContent = `Total Salary Payout: ${formatMoney(total)}`;
    showMessage("Total payout calculated");
  });

  dom.highestBtn.addEventListener("click", () => {
    const highest = payroll.highestPaid();
    if (!highest) {
      dom.output.textContent = "No employees available";
      showMessage("Add employees first", true);
      return;
    }
    dom.output.textContent = `Highest Paid Employee\n\n${highest.salarySlip()}`;
    showMessage("Highest paid employee shown");
  });

  dom.seedBtn.addEventListener("click", () => {
    if (payroll.employees.length > 0) {
      showMessage("Demo data skipped because employees already exist", true);
      return;
    }

    payroll.addEmployee(101, "Aditi", 28000, 12);
    payroll.addEmployee(102, "Rahul", 52000, 5);
    payroll.addEmployee(103, "Meera", 61000, 9);
    renderStats();
    renderTable();
    dom.output.textContent = "Loaded 3 demo employees.";
    showMessage("Demo data loaded");
  });

  dom.clearBtn.addEventListener("click", () => {
    clearForm();
    showMessage("Form cleared");
  });
}

function init() {
  wireEvents();
  renderStats();
  renderTable();
}

init();
