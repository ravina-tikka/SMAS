# Smart Emergency Alert System

A production-ready MCA mini project.

## Project Features
- User Authentication (JWT + Role-based Access)
- Emergency SOS Alerts with Geolocation
- Live Admin Dashboard with Real-time Auto-refresh
- Responsive Modern UI with Animations & Toasts

## Setup Instructions

### 1. Database Setup
1. Ensure MySQL is installed and running.
2. Create a database named `smart_emergency`:
   ```sql
   CREATE DATABASE smart_emergency;
   ```
3. Update the database credentials in the `.env` file if necessary (default is `root` with no password on `localhost:3306`).
4. Import `database_schema.sql` to initialize tables, or let SQLAlchemy create them automatically on the first run.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder.
2. Create a virtual environment (optional but recommended):
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```
3. Install the requirements:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI application:
   ```bash
   uvicorn main:app --reload
   ```
5. The API will be available at `http://localhost:8000`. You can view the API documentation at `http://localhost:8000/docs`.

### 3. Frontend Setup
1. The frontend relies purely on HTML/CSS/JS and does not require a build step.
2. You can use any static file server to serve the `frontend` folder.
   - Using VS Code: Right-click `index.html` and select **Open with Live Server**.
   - Using Python: `python -m http.server 8080` (from the `frontend` directory).
3. Access the application in your browser (e.g., `http://localhost:8080`).

## Architecture
- **Backend:** FastAPI, SQLAlchemy, MySQL, JWT Authentication.
- **Frontend:** Vanilla JavaScript, CSS3, HTML5 (Fetch API for integration).
