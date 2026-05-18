FROM python:3.12-slim
WORKDIR /workspace

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
        build-essential \
        libpq-dev \
        curl \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir uv

# Copy shared package first for better layer caching.
# Build context MUST be the project root (context: ../../.. in docker-compose).
COPY shared/ shared/
COPY services/identity-account-service/ services/identity-account-service/

# Install shared, then the service itself.
RUN uv pip install --system --no-cache \
        -e shared/ \
        -e services/identity-account-service/

WORKDIR /workspace/services/identity-account-service

# Create log directory — mounted as a bind volume in docker-compose for host access.
RUN mkdir -p /var/log/nls/identity-account-service

ENV SERVICE_PORT=8001
EXPOSE 8001

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${SERVICE_PORT:-8001}"]
