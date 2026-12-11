.PHONY: update update-dependencies update-lockfile doctor-test test install loc reset-dev help

MAKEFLAGS += --no-print-directory

# ponytail: oxfmt/svelte-check/vitest lack --quiet; one status line, dump log only on failure
STEP := sh -c 'label=$$1; shift; out=$$("$$@" 2>&1); r=$$?; if [ $$r -eq 0 ]; then echo "$$label ok"; else printf "%s\n" "$$out"; echo "$$label failed"; exit $$r; fi' --

# Doctor upgrade then lockfile refresh
update:
	@$(MAKE) update-dependencies
	@$(MAKE) update-lockfile

# Doctor: each upgrade = typecheck + lint + build (host) + test (Playwright image)
update-dependencies:
	@echo "Doctor upgrade (typecheck + lint + build + test gate)..."
	@npx --yes npm-check-updates --upgrade --interactive --doctor --doctorTest "make doctor-test" --format group

# Refresh lockfile only (package.json ranges), doctor gate, restore lock on failure
update-lockfile:
	@echo "Refreshing package-lock.json (lock-only + doctor gate)..."
	@cp package-lock.json package-lock.json.bak
	@cp package.json package.json.bak
	@( \
		npm install --package-lock-only --no-fund --no-audit && \
		npm ci --prefer-offline --no-fund --no-audit && \
		$(MAKE) doctor-test; \
		r=$$?; \
		if [ $$r -eq 0 ]; then \
			rm -f package-lock.json.bak package.json.bak; \
			echo "update-lockfile ok"; \
		else \
			echo "update-lockfile failed, restoring package.json and package-lock.json"; \
			mv package-lock.json.bak package-lock.json; \
			mv package.json.bak package.json; \
			npm ci --prefer-offline --no-fund --no-audit; \
		fi; \
		exit $$r \
	)

# Fresh eslint run: cache can hide rule/plugin regressions after upgrades
doctor-test:
	@rm -f .eslintcache
	@$(STEP) typecheck npm run typecheck
	@$(STEP) lint npm run lint
	@$(STEP) build npm run build
	@$(STEP) test $(MAKE) test

# Browsers and OS libraries come from the Playwright image, not the host.
test:
	@version=$$(node -e 'const lock=JSON.parse(require("node:fs").readFileSync("package-lock.json","utf8")); const playwright=lock.packages["node_modules/playwright"]; if(!playwright||!playwright.version){console.error("package-lock.json has no playwright version"); process.exit(1)} process.stdout.write(playwright.version)'); \
	PLAYWRIGHT_VERSION=$$version docker compose -f docker/app/test/compose.yml run --rm test

# Reset prod Docker stack and optional external network for prod compose.
reset-dev:
	@echo "Stopping and removing prod stack resources (containers, images, volumes)..."
	docker compose -f docker/app/prod/compose.yml down -v --rmi all --remove-orphans
	@echo "Ensuring prod network exists..."
	docker network create caddie_network || true
	@echo "Stopping and removing the Playwright test container and its node_modules volume..."
	PLAYWRIGHT_VERSION=unused docker compose -f docker/app/test/compose.yml down -v --remove-orphans
	@echo "Dev environment reset complete. Start dev with: npm run dev"

install:
	npm ci --prefer-offline

loc:
	npx --yes cloc --exclude-dir=node_modules,dist,coverage,.svelte-kit,static,build --exclude-list-file=package-lock.json .

help:
	@echo "Available targets:"
	@echo "  update               - update-dependencies then update-lockfile"
	@echo "  update-dependencies  - Doctor upgrade with typecheck + lint + build + test gate"
	@echo "  update-lockfile      - Refresh lockfile only, doctor gate, restore lock on failure"
	@echo "  doctor-test          - Single doctor gate step (typecheck/lint/build/test)"
	@echo "  test                 - Run behavior tests in the Playwright image"
	@echo "  reset-dev      - Tear down prod compose, recreate network"
	@echo "  install        - Install dependencies (npm ci)"
	@echo "  loc            - Count lines of code"
