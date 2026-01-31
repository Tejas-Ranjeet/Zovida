
# Use Python 3.11 slim image for smaller size (Debian 12 Bookworm based)
FROM python:3.11-slim

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

# Set working directory
WORKDIR /app

# Install system dependencies
# libgomp1: for scikit-learn/numpy optimizations (OpenMP)
# libgl1: replacement for libgl1-mesa-glx in Debian 12 (needed for some image libs)
# libglib2.0-0: often needed by image processing libraries
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libgomp1 \
    libgl1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first to leverage Docker cache
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application
COPY . .

# Check for syntax errors (will fail build if code is invalid)
RUN python -m compileall app

# Expose port 8080
EXPOSE 8080

# Command to run the application using uvicorn
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8080", "--log-level", "debug"]
