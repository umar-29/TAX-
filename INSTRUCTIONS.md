# How to Run the "HELL YEAH PROJECT" Application

This guide will help you set up and run both the Backend (Flask) and Frontend (React/Vite) of the application.

## Prerequisites

Ensure you have the following installed on your system:
1.  **Python** (v3.8 or higher)
2.  **Node.js** (v16 or higher) & **npm**
3.  **MongoDB** (Ensure it is installed and running on `localhost:27017`)

---

## 1. Backend Setup (Flask)

The backend runs on `http://localhost:5000`.

1.  Open a terminal and **navigate to the `backend` directory**:
    ```powershell
    cd backend
    ```

2.  (Optional but recommended) **Create a virtual environment**:
    ```powershell
    python -m venv venv
    .\venv\Scripts\activate
    ```

3.  **Install Dependencies**:
    ```powershell
    pip install -r requirements.txt
    ```

4.  **Start the Server**:
    Make sure MongoDB is running first!
    ```powershell
    python app.py
    ```

   You should see output indicating the server is running on port `5000`.

---

## 2. Frontend Setup (React + Vite)

The frontend usually runs on `http://localhost:5173`.

1.  Open a **new** terminal (keep the backend running) and **navigate to the `frontend` directory**:
    ```powershell
    cd frontend
    ```

2.  **Install Dependencies**:
    ```powershell
    npm install
    ```

3.  **Start the Development Server**:
    ```powershell
    npm run dev
    ```

   Hold `Ctrl` and click the Local URL (e.g., `http://localhost:5173`) shown in the terminal to open the app in your browser.

---

## Troubleshooting

-   **MongoDB Connection Error**: If the backend fails to connect, ensure your MongoDB service is active.
-   **Missing Modules**: If Python complains about missing modules, re-run `pip install -r requirements.txt`.
-   **Port Conflicts**: Ensure ports `5000` and `5173` are not being used by other applications.
