.PHONY: dev api web ip install

dev:
	@trap 'kill 0' INT TERM EXIT; \
	$(MAKE) --no-print-directory api & \
	$(MAKE) --no-print-directory web & \
	wait

api:
	cd server && node index.js

# "| cat" stops react-scripts from clearing the terminal, so the address stays visible
web: ip
	cd client && FORCE_COLOR=1 npm start | cat

# Address for opening the site from other devices in the same network
ip:
	@addr=$$(ip route get 1.1.1.1 2>/dev/null | sed -n 's/.* src \([0-9.]*\).*/\1/p'); \
	echo "On your network: http://$${addr:-localhost}:$${PORT:-3000}"

install:
	cd server && npm install
	cd client && npm install
