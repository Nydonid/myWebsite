.PHONY: dev api web install

dev:
	@trap 'kill 0' INT TERM EXIT; \
	$(MAKE) --no-print-directory api & \
	$(MAKE) --no-print-directory web & \
	wait

api:
	cd server && node index.js

web:
	cd client && npm start

install:
	cd server && npm install
	cd client && npm install
