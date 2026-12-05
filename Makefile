.PHONY: dev build preview install clean

dev: node_modules
	npm run dev

build: node_modules
	npm run build

preview: build
	npm run preview

install: node_modules

node_modules: package.json package-lock.json
	npm ci
	@touch node_modules

clean:
	rm -rf dist
