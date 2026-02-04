# Memory Print
## Install project
```
git clone https://gitlab.com/djbrain90/memory-print.git
cd memory-print
git checkout develop
cp .env.example .env
echo "127.0.0.1       front.local.memory" | sudo tee -a /etc/hosts
docker-compose up -d
```
Project will be available on http://front.local.memory:3000/
