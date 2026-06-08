#!/bin/bash
echo "===================================================="
echo "Starting LJRMS Application..."
echo "===================================================="

# Step 0: Start portable database if not running
echo "Checking database status..."
if ! (echo >/dev/tcp/localhost/5432) >/dev/null 2>&1; then
    echo "Database is not running. Starting portable PostgreSQL..."
    if [ -f "db_temp/pgsql/data/postmaster.pid" ]; then
        echo "Removing stale database lock file..."
        rm -f "db_temp/pgsql/data/postmaster.pid"
    fi
    ./db_temp/pgsql/bin/pg_ctl -D ./db_temp/pgsql/data -l ./db_temp/pgsql/data/server.log start
    echo "Waiting for database to start..."
    while ! (echo >/dev/tcp/localhost/5432) >/dev/null 2>&1; do
        sleep 2
    done
    echo "Database started successfully."
else
    echo "Database is already running on port 5432."
fi

# Step 1: Install backend dependencies if not present
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && npm install && cd ..
else
    echo "Backend dependencies already installed."
fi

# Step 2: Install frontend dependencies if not present
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
else
    echo "Frontend dependencies already installed."
fi

# Step 3: Run database sync and seed
echo "Syncing database schema and seeding..."
cd backend
npx prisma db push
npx prisma db seed
cd ..

# Step 4: Start backend and frontend concurrently
echo "Starting backend and frontend servers..."
npx concurrently "npm run dev --prefix backend" "npm run dev --prefix frontend"

