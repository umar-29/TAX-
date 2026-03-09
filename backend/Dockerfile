FROM python:3.9-slim

WORKDIR /app

COPY requirements.txt .

# Install dependencies, handle potentially missing system packages for ML libs
# We also update pip, and install gcc just in case for building some packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

COPY . .

# Expose port from container
EXPOSE 5000

# Start server
CMD ["python", "app.py"]
