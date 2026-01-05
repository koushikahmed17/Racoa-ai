# Docker Setup Guide

This guide explains how to run the Raco AI E-commerce API using Docker.

## Prerequisites

- Docker >= 20.10
- Docker Compose >= 2.0

## Quick Start

### 1. Build and Run with Docker Compose

```bash
# Build and start all services (PostgreSQL, Redis, and App)
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop all services
docker-compose down
```

### 2. Run Database Services Only (for local development)

If you want to run the app locally but use Docker for databases:

```bash
# Start only PostgreSQL and Redis
docker-compose -f docker-compose.dev.yml up -d

# Stop services
docker-compose -f docker-compose.dev.yml down
```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=raco_backend
POSTGRES_PORT=5432

# Redis
REDIS_PORT=6379

# Application
NODE_ENV=production
PORT=3000
BASE_URL=http://localhost:3000

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Stripe
STRIPE_MODE=test
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# bKash
BKASH_MODE=sandbox
BKASH_APP_KEY=your_app_key
BKASH_APP_SECRET=your_app_secret
BKASH_USERNAME=your_username
BKASH_PASSWORD=your_password

# Logging
LOG_LEVEL=info
```

## Docker Commands

### Build the Docker Image

```bash
docker build -t raco-ai:latest .
```

### Run the Container

```bash
docker run -d \
  --name raco-app \
  -p 3000:3000 \
  --env-file .env \
  raco-ai:latest
```

### Run with Docker Compose

```bash
# Start all services
docker-compose up -d

# Rebuild and start
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

## Database Migrations

Migrations run automatically when the container starts. To run manually:

```bash
# Inside the container
docker-compose exec app npx prisma migrate deploy

# Or run Prisma Studio
docker-compose exec app npx prisma studio
```

## Accessing Services

- **API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/api/health
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Development Workflow

### Option 1: Full Docker Setup

1. Start all services:
   ```bash
   docker-compose up -d
   ```

2. Run migrations:
   ```bash
   docker-compose exec app npx prisma migrate deploy
   ```

3. Seed database (optional):
   ```bash
   docker-compose exec app npm run db:seed
   ```

4. View logs:
   ```bash
   docker-compose logs -f app
   ```

### Option 2: Hybrid Setup (Databases in Docker, App Local)

1. Start only databases:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. Update `.env` to use Docker service names:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/raco_backend?schema=public
   REDIS_HOST=localhost
   REDIS_PORT=6379
   ```

3. Run the app locally:
   ```bash
   npm install
   npm run prisma:generate
   npm run prisma:migrate
   npm run dev
   ```

## Troubleshooting

### Container won't start

```bash
# Check logs
docker-compose logs app

# Check container status
docker-compose ps

# Restart services
docker-compose restart
```

### Database connection issues

```bash
# Check if PostgreSQL is healthy
docker-compose exec postgres pg_isready -U postgres

# Check database logs
docker-compose logs postgres
```

### Redis connection issues

```bash
# Test Redis connection
docker-compose exec redis redis-cli ping

# Check Redis logs
docker-compose logs redis
```

### Rebuild from scratch

```bash
# Stop and remove everything
docker-compose down -v

# Remove images
docker-compose rm -f

# Rebuild
docker-compose build --no-cache
docker-compose up -d
```

## Production Deployment

For production, consider:

1. **Use environment-specific `.env` files**
2. **Set up proper secrets management** (Docker secrets, AWS Secrets Manager, etc.)
3. **Use a reverse proxy** (nginx, Traefik) in front of the app
4. **Set up proper logging** (ELK stack, CloudWatch, etc.)
5. **Configure health checks** and monitoring
6. **Use managed databases** (RDS, Cloud SQL) instead of containerized databases
7. **Set resource limits** in docker-compose.yml:
   ```yaml
   services:
     app:
       deploy:
         resources:
           limits:
             cpus: '1'
             memory: 1G
   ```

## Dockerfile Details

The Dockerfile uses a multi-stage build:

1. **Builder stage**: Installs all dependencies and generates Prisma Client
2. **Production stage**: Only includes production dependencies and optimized image

This results in a smaller final image (~200MB vs ~500MB).

## Security Best Practices

- ✅ Runs as non-root user (`nodejs`)
- ✅ Uses `dumb-init` for proper signal handling
- ✅ Multi-stage build reduces attack surface
- ✅ Health checks enabled
- ✅ Minimal Alpine base image

## Volume Persistence

Data is persisted in Docker volumes:
- `postgres_data`: Database data
- `redis_data`: Redis data
- `./logs`: Application logs (mounted from host)

To backup data:
```bash
docker run --rm -v raco-ai_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz /data
```


