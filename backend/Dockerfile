# Build from the repo root, because the API reads sources/ and samples/:
#   docker build -f backend/Dockerfile .
FROM ghcr.io/astral-sh/uv:0.12.5-python3.12-trixie-slim AS build
WORKDIR /srv/backend
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --locked --no-dev

FROM python:3.12-slim
WORKDIR /srv/backend
ENV PATH="/srv/backend/.venv/bin:$PATH" PYTHONUNBUFFERED=1
COPY --from=build /srv/backend/.venv .venv
COPY backend/app app
COPY sources /srv/sources
COPY samples /srv/samples
RUN useradd --system app
USER app
EXPOSE 8000
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
