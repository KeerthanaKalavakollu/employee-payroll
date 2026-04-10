#include <iostream>
#include <vector>
#include <fstream>
#include <string>
using namespace std;

class Employee {
private:
    int empId;
    string name;
    double basicPay;
    int otHours;

public:
    Employee() {}

    Employee(int id, string n, double bp, int ot) {
        empId = id;
        name = n;
        basicPay = bp;
        otHours = ot;
    }

    int getEmpId() { return empId; }
    string getName() { return name; }
    double getBasicPay() { return basicPay; }
    int getOTHours() { return otHours; }

    void setOTHours(int ot) {
        if (ot >= 0)
            otHours = ot;
        else
            cout << "Invalid OT hours\n";
    }

    double calculateGross() {
        double otRate = 100;
        return basicPay + (otHours * otRate);
    }

    double calculateTax() {
        double gross = calculateGross();
        if (gross <= 30000) return gross * 0.05;
        else if (gross <= 60000) return gross * 0.10;
        else return gross * 0.15;
    }

    double calculateNet() {
        return calculateGross() - calculateTax();
    }

    void displayPayslip() {
        cout << "\n--- Salary Slip ---\n";
        cout << "Emp ID: " << empId << endl;
        cout << "Name: " << name << endl;
        cout << "Basic Pay: " << basicPay << endl;
        cout << "OT Hours: " << otHours << endl;
        cout << "Gross Pay: " << calculateGross() << endl;
        cout << "Tax: " << calculateTax() << endl;
        cout << "Net Pay: " << calculateNet() << endl;
    }

    void saveToFile(ofstream &out) {
        out << empId << " " << name << " " << basicPay << " " << otHours << endl;
    }
};

class PayrollSystem {
private:
    vector<Employee> employees;

    int findEmployeeIndex(int id) {
        for (int i = 0; i < static_cast<int>(employees.size()); i++) {
            if (employees[i].getEmpId() == id)
                return i;
        }
        return -1;
    }

public:
    void addEmployee() {
        int id, ot;
        string name;
        double basic;

        cout << "Enter EmpID: ";
        cin >> id;

        if (findEmployeeIndex(id) != -1) {
            cout << "EmpID must be unique!\n";
            return;
        }

        cout << "Enter Name: ";
        cin >> name;

        cout << "Enter Basic Pay: ";
        cin >> basic;

        cout << "Enter OT Hours: ";
        cin >> ot;

        if (basic < 0 || ot < 0) {
            cout << "Invalid input!\n";
            return;
        }

        employees.push_back(Employee(id, name, basic, ot));
        cout << "Employee added successfully!\n";
    }

    void updateOT() {
        int id, ot;
        cout << "Enter EmpID: ";
        cin >> id;

        int index = findEmployeeIndex(id);
        if (index == -1) {
            cout << "Employee not found!\n";
            return;
        }

        cout << "Enter new OT hours: ";
        cin >> ot;

        employees[index].setOTHours(ot);
        cout << "Updated successfully!\n";
    }

    void generatePayslip() {
        int id;
        cout << "Enter EmpID: ";
        cin >> id;

        int index = findEmployeeIndex(id);
        if (index == -1) {
            cout << "Employee not found!\n";
            return;
        }

        employees[index].displayPayslip();
    }

    void totalPayout() {
        double total = 0;
        for (auto &e : employees) {
            total += e.calculateNet();
        }
        cout << "Total Salary Payout: " << total << endl;
    }

    void highestPaid() {
        if (employees.empty()) {
            cout << "No employees available\n";
            return;
        }

        Employee maxEmp = employees[0];
        for (auto &e : employees) {
            if (e.calculateNet() > maxEmp.calculateNet())
                maxEmp = e;
        }

        cout << "\nHighest Paid Employee:\n";
        maxEmp.displayPayslip();
    }

    void saveData() {
        ofstream out("employees.txt");
        for (auto &e : employees) {
            e.saveToFile(out);
        }
        out.close();
    }
};

int main() {
    PayrollSystem system;
    int choice;

    do {
        cout << "\n--- Payroll System ---\n";
        cout << "1. Add Employee\n";
        cout << "2. Update OT Hours\n";
        cout << "3. Generate Payslip\n";
        cout << "4. Total Salary Payout\n";
        cout << "5. Highest Paid Employee\n";
        cout << "6. Exit\n";
        cout << "Enter choice: ";
        cin >> choice;

        switch (choice) {
            case 1: system.addEmployee(); break;
            case 2: system.updateOT(); break;
            case 3: system.generatePayslip(); break;
            case 4: system.totalPayout(); break;
            case 5: system.highestPaid(); break;
            case 6: system.saveData(); cout << "Exiting...\n"; break;
            default: cout << "Invalid choice\n";
        }

    } while (choice != 6);

    return 0;
}