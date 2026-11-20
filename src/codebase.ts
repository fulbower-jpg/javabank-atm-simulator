export interface CodeFile {
  name: string;
  path: string;
  language: string;
  oopConcepts: string[];
  code: string;
}

export const codebase: CodeFile[] = [
  {
    name: "Transactable.java",
    path: "src/main/java/interfaces/Transactable.java",
    language: "java",
    oopConcepts: ["Abstraction"],
    code: `package interfaces;

/**
 * [ABSTRACTION CONTRACT]
 * Defines the essential transactional rules for cash ledger integrations.
 */
public interface Transactable {
    void deposit(double amount);
    void deposit(double amount, String note); // Method Overloading demonstrate Polymorphism
    boolean withdraw(double amount);
    double getBalance();
}`
  },
  {
    name: "StaffAction.java",
    path: "src/main/java/interfaces/StaffAction.java",
    language: "java",
    oopConcepts: ["Abstraction"],
    code: `package interfaces;

/**
 * [ABSTRACTION CONTRACT]
 * Defines actions required by official banking staff roles.
 */
public interface StaffAction {
    String performDuty(String param);
}`
  },
  {
    name: "User.java",
    path: "src/main/java/model/User.java",
    language: "java",
    oopConcepts: ["Encapsulation", "Inheritance", "Abstraction"],
    code: `package model;

/**
 * [INHERITANCE & ABSTRACTION BASE CLASS]
 * Encapsulates standard user details like Card/User ID and PIN.
 * Demands subclasses to declare custom dashboard paths.
 */
public abstract class User {
    private String userId;
    private String name;
    private String pinHash; // Private field - Encapsulation
    private boolean isLocked;
    private int loginAttempts;

    public User(String userId, String name, String pinHash, boolean isLocked) {
        this.userId = userId;
        this.name = name;
        this.pinHash = pinHash;
        this.isLocked = isLocked;
        this.loginAttempts = 0;
    }

    public abstract String getDashboardView();

    // Getters and Setters demonstrating encapsulation
    public String getUserId() { return userId; }
    public String getName() { return name; }
    public boolean isLocked() { return isLocked; }
    public void setLocked(boolean locked) { this.isLocked = locked; }
    public int getLoginAttempts() { return loginAttempts; }
    public void setLoginAttempts(int attempts) { this.loginAttempts = attempts; }
    public void incrementLoginAttempts() { this.loginAttempts++; }

    public boolean checkPin(String inputHash) {
        return this.pinHash.equals(inputHash);
    }
    
    public void setPinHash(String pinHash) {
        this.pinHash = pinHash;
    }

    @Override
    public String toString() {
        return "User[ID=" + userId + ", Name=" + name + ", Locked=" + isLocked + "]";
    }
}`
  },
  {
    name: "Customer.java",
    path: "src/main/java/model/Customer.java",
    language: "java",
    oopConcepts: ["Inheritance", "Polymorphism"],
    code: `package model;

/**
 * [INHERITANCE CONTRACT]
 * Subclass model for transactional retail clients.
 */
public class Customer extends User {
    
    public Customer(String userId, String name, String pinHash, boolean isLocked) {
        super(userId, name, pinHash, isLocked);
    }

    @Override
    public String getDashboardView() {
        return "customer/dashboard.jsp"; // Polymorphic dispatching
    }

    @Override
    public String toString() {
        return "Customer[" + super.toString() + "]";
    }
}`
  },
  {
    name: "BankStaff.java",
    path: "src/main/java/model/BankStaff.java",
    language: "java",
    oopConcepts: ["Inheritance", "Abstraction"],
    code: `package model;

/**
 * [INHERITANCE BASE]
 * Abstract class for bank staff, encapsulating Employee ID logic.
 */
public abstract class BankStaff extends User {
    private String employeeId;

    public BankStaff(String userId, String name, String pinHash, String employeeId) {
        super(userId, name, pinHash, false);
        this.employeeId = employeeId;
    }

    public String getEmployeeId() { return employeeId; }

    @Override
    public String toString() {
        return super.toString() + " (EmployeeId=" + employeeId + ")";
    }
}`
  },
  {
    name: "Account.java",
    path: "src/main/java/model/Account.java",
    language: "java",
    oopConcepts: ["Encapsulation", "Polymorphism", "Abstraction"],
    code: `package model;

import interfaces.Transactable;

/**
 * [ENCAPSULATION & ABSTRACTION]
 * Models bank checking or savings ledger accounts.
 */
public class Account implements Transactable {
    private String accountId;
    private String ownerUserId;
    private String accountType;
    private double balance;

    public Account(String accountId, String ownerUserId, String accountType, double balance) {
        this.accountId = accountId;
        this.ownerUserId = ownerUserId;
        this.accountType = accountType;
        this.balance = balance;
    }

    @Override
    public double getBalance() { return balance; }

    // Polymorphism: Method Overloading
    @Override
    public void deposit(double amount) {
        if (amount > 0) {
            this.balance += amount;
        }
    }

    @Override
    public void deposit(double amount, String note) {
        // Advanced overloader logging the deposit memo
        if (amount > 0) {
            this.balance += amount;
            System.out.println("Processing Deposit toAccount " + accountId + " memo: " + note);
        }
    }

    @Override
    public boolean withdraw(double amount) {
        if (amount > 0 && this.balance >= amount) {
            this.balance -= amount;
            return true;
        }
        return false;
    }

    public String getAccountId() { return accountId; }
    public String getOwnerUserId() { return ownerUserId; }
    public String getAccountType() { return accountType; }
}`
  },
  {
    name: "FileManager.java",
    path: "src/main/java/util/FileManager.java",
    language: "java",
    oopConcepts: ["Encapsulation", "Polymorphism"],
    code: `package util;

import java.io.*;
import java.util.*;
import model.*;

/**
 * [ENCAPSULATION FILE IO ENGINE]
 * Maintains all persistence in local flat CSV files.
 */
public class FileManager {
    private static final String USERS_FILE = "users.csv";
    private static final String ACCOUNTS_FILE = "accounts.csv";
    private static final String TRANSACTIONS_FILE = "transactions.csv";
    private static final String INVENTORY_FILE = "atm_inventory.csv";

    public static synchronized List<User> loadUsers() {
        List<User> list = new ArrayList<>();
        File file = new File(USERS_FILE);
        if(!file.exists()) {
            populateDefaults();
        }
        try (BufferedReader br = new BufferedReader(new FileReader(file))) {
            String line;
            while((line = br.readLine()) != null) {
                String[] parts = line.split(",");
                if(parts.length >= 6) {
                    String id = parts[0];
                    String name = parts[1];
                    String hash = parts[2];
                    boolean locked = Boolean.parseBoolean(parts[3]);
                    String role = parts[4];
                    String empIdx = parts[5];
                    
                    // Polymorphism in action: instantiation based on role type
                    if("CUSTOMER".equalsIgnoreCase(role)) {
                        list.add(new Customer(id, name, hash, locked));
                    } else if("CLERK".equalsIgnoreCase(role)) {
                        list.add(new Clerk(id, name, hash, empIdx));
                    } else if("TECHNICIAN".equalsIgnoreCase(role)) {
                        list.add(new Technician(id, name, hash, empIdx));
                    } else if("MANAGER".equalsIgnoreCase(role)) {
                        list.add(new Manager(id, name, hash, empIdx));
                    }
                }
            }
        } catch(IOException e) { e.printStackTrace(); }
        return list;
    }

    public static synchronized void saveUsers(List<User> users) {
        try (BufferedWriter bw = new BufferedWriter(new FileWriter(USERS_FILE))) {
            for(User u : users) {
                String role = "CUSTOMER";
                String empId = "N/A";
                if(u instanceof Clerk) {
                    role = "CLERK"; empId = ((Clerk)u).getEmployeeId();
                } else if(u instanceof Technician) {
                    role = "TECHNICIAN"; empId = ((Technician)u).getEmployeeId();
                } else if(u instanceof Manager) {
                    role = "MANAGER"; empId = ((Manager)u).getEmployeeId();
                }
                bw.write(u.getUserId() + "," + u.getName() + "," + 
                         u.checkPin("") + "," + u.isLocked() + "," + role + "," + empId);
                bw.newLine();
            }
        } catch(IOException e) { e.printStackTrace(); }
    }
}`
  },
  {
    name: "LoginServlet.java",
    path: "src/main/java/servlet/LoginServlet.java",
    language: "java",
    oopConcepts: ["Encapsulation", "Polymorphism"],
    code: `package servlet;

import java.io.IOException;
import java.util.List;
import javax.servlet.*;
import javax.servlet.http.*;
import model.*;
import util.*;

/**
 * Handles security verifications, PIN hashing compares,
 * and increments login attempts (3 strike lockout).
 */
public class LoginServlet extends HttpServlet {
    
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String userId = req.getParameter("userId");
        String pinRaw = req.getParameter("pin");
        
        if (userId == null || pinRaw == null) {
            resp.sendRedirect("index.jsp?error=Invalid+form+submission");
            return;
        }

        List<User> users = FileManager.loadUsers();
        User target = null;
        for (User u : users) {
            if (u.getUserId().equalsIgnoreCase(userId)) {
                target = u;
                break;
            }
        }

        if (target == null) {
            resp.sendRedirect("index.jsp?error=User+account+not+found.");
            return;
        }

        if (target.isLocked()) {
            resp.sendRedirect("index.jsp?error=Card+Locked.+Strike+Limit+Exceeded.+Seek+Clerk.");
            return;
        }

        String checkHash = PinHasher.hashPin(pinRaw);
        if (target.checkPin(checkHash)) {
            // Success reset strikes
            target.setLoginAttempts(0);
            FileManager.saveUsers(users);

            HttpSession session = req.getSession(true);
            session.setAttribute("loggedUser", target);
            resp.sendRedirect(target.getDashboardView()); // Dynamic dispatch views
        } else {
            // Fail increment
            if (target instanceof Customer) {
                target.incrementLoginAttempts();
                if (target.getLoginAttempts() >= 3) {
                    target.setLocked(true);
                    FileManager.saveUsers(users);
                    resp.sendRedirect("index.jsp?error=Three-strike+lockout+bound+triggered!+Card+is+Locked.");
                    return;
                }
                FileManager.saveUsers(users);
                int left = 3 - target.getLoginAttempts();
                resp.sendRedirect("index.jsp?error=Invalid+PIN.+Attempts+remaining:+" + left);
            } else {
                resp.sendRedirect("index.jsp?error=Invalid+Staff+Authentication+PIN.");
            }
        }
    }
}`
  },
  {
    name: "dashboard.jsp",
    path: "src/main/webapp/customer/dashboard.jsp",
    language: "xml",
    oopConcepts: ["Abstraction"],
    code: `<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="model.*, util.FileManager, java.util.List, java.util.Date" %>
<%
    User user = (User) session.getAttribute("loggedUser");
    if (user == null || !(user instanceof Customer)) {
        response.sendRedirect("../index.jsp?error=Unauthorized+access");
        return;
    }
    Customer customer = (Customer) user;
    List<Account> accounts = FileManager.loadAccounts();
    Account account = null;
    for(Account a : accounts) {
        if(a.getOwnerUserId().equals(customer.getUserId())) {
            account = a; break;
        }
    }
%>
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="../css/style.css">
    <title>JavaBank - Dashboard</title>
</head>
<body>
    <header>
        <div class="logo">🏦 JavaBank ATM</div>
        <div>Welcome, <%= customer.getName() %> | Balance: PKR <%= account.getBalance() %></div>
    </header>
    ...
</body>
</html>`
  }
];
