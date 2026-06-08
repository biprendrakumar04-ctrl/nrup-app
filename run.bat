@echo off
echo ====================================================
echo Starting LJRMS Application...
echo ====================================================

:: Step 0: Start portable database if not running
echo Checking database status...
netstat -ano | findstr :5432 >nul 2>&1
if %errorlevel% neq 0 (
    echo Database is not running. Starting portable PostgreSQL...
    if exist "db_temp\pgsql\data\postmaster.pid" (
        echo Removing stale database lock file...
        del /f /q "db_temp\pgsql\data\postmaster.pid"
    )
    start "" /B "db_temp\pgsql\bin\postgres.exe" -D "db_temp\pgsql\data"
    echo Waiting for database to start...
    
    :wait_loop
    timeout /t 2 /nobreak >nul
    netstat -ano | findstr :5432 >nul 2>&1
    if %errorlevel% neq 0 (
        goto wait_loop
    )
    echo Database started successfully.
) else (
    echo Database is already running on port 5432.
)

:: Step 1: Check and install backend dependencies
if not exist "backend\node_modules\" (
    echo Installing backend dependencies...
    cd backend
    call npm install
    cd ..
) else (
    echo Backend dependencies already installed.
)

:: Step 2: Check and install frontend dependencies
if not exist "frontend\node_modules\" (
    echo Installing frontend dependencies...
    cd frontend
    call npm install
    cd ..
) else (
    echo Frontend dependencies already installed.
)

:: Step 3: Run Database sync and seed
echo Syncing database schema and seeding...
cd backend
call npx prisma db push
call npx prisma db seed
cd ..

:: Step 4: Start backend in a new window
echo Starting backend server...
start cmd /k "cd backend && npm run dev"

:: Step 5: Start frontend in this window
echo Starting frontend server...
cd frontend
call npm run dev

