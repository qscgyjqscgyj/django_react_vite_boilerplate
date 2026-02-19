.PHONY: help up down build logs shell db-shell migrate makemigrations createsuperuser dev-web dev-mobile dev-all generate-types lint format

# Colors
GREEN  := \033[0;32m
YELLOW := \033[0;33m
NC     := \033[0m # No Color

help: ## Show this help
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'

# =============================================================================
# Docker
# =============================================================================

up: ## Start all Docker containers
	docker compose up -d

down: ## Stop all Docker containers
	docker compose down

build: ## Build Docker containers
	docker compose build

logs: ## Show Docker logs (follow)
	docker compose logs -f

logs-web: ## Show Django logs (follow)
	docker compose logs -f web

# =============================================================================
# Django
# =============================================================================

shell: ## Open Django shell
	docker compose exec web python manage.py shell

db-shell: ## Open PostgreSQL shell
	docker compose exec db psql -U $${POSTGRES_USER:-boilerplate_user} -d $${POSTGRES_DB:-boilerplate_db}

migrate: ## Run Django migrations
	docker compose exec web python manage.py migrate

makemigrations: ## Create Django migrations
	docker compose exec web python manage.py makemigrations

createsuperuser: ## Create Django superuser
	docker compose exec web python manage.py createsuperuser

collectstatic: ## Collect static files
	docker compose exec web python manage.py collectstatic --noinput

seed: ## Seed database with test data
	docker compose exec web python manage.py seed_data

seed-clear: ## Clear test data and reseed
	docker compose exec web python manage.py seed_data --clear

# =============================================================================
# Frontend
# =============================================================================

dev-web: ## Start web app (Vite)
	pnpm dev:web

dev-mobile: ## Start mobile app (Expo)
	pnpm dev:mobile

dev-all: ## Start all frontend apps
	pnpm dev:web & pnpm dev:mobile

generate-types: ## Generate TypeScript types from OpenAPI schema
	pnpm generate-types

# =============================================================================
# Code Quality
# =============================================================================

lint: ## Run linters
	pnpm lint

format: ## Format code
	pnpm format

# =============================================================================
# Shortcuts
# =============================================================================

mm: makemigrations ## Alias for makemigrations
m: migrate ## Alias for migrate

