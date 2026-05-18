FROM python:3.12-slim
WORKDIR /workspace

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
        curl \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir uv

# Copy shared package first for better layer caching.
# Build context MUST be the project root (context: ../../.. in docker-compose).
COPY shared/ shared/
COPY services/api-gateway/ services/api-gateway/

# Install shared kernel, then the gateway itself.
RUN uv pip install --system --no-cache \
        -e shared/ \
        -e services/api-gateway/

WORKDIR /workspace/services/api-gateway

# Create log directory — mounted as a bind volume in docker-compose for host access.
RUN mkdir -p /var/log/nls/api-gateway

ENV SERVICE_PORT=8080
EXPOSE 8080

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${SERVICE_PORT:-8080} --workers 1"]