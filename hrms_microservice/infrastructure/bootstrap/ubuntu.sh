#!/bin/bash
set -euo pipefail
exec > >(tee -a /var/log/hrms-bootstrap.log | logger -t hrms-bootstrap -s 2>/dev/console) 2>&1
export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y awscli ca-certificates nginx openjdk-17-jre-headless python3 unzip

groupadd --system hrms-db 2>/dev/null || true
for user in hrms-eureka hrms-attendance hrms-payroll hrms-gateway; do
  id -u "$user" >/dev/null 2>&1 || useradd --system --home-dir /opt/hrms --no-create-home --shell /usr/sbin/nologin "$user"
done
usermod -a -G hrms-db hrms-attendance
usermod -a -G hrms-db hrms-payroll
install -d -o root -g root -m 0755 /opt/hrms /var/www/hrms /etc/hrms
aws s3 cp s3://__ARTIFACT_BUCKET__/__ARTIFACT_KEY__ /tmp/hrms-demo-artifact.zip --region __REGION__
unzip -q -o /tmp/hrms-demo-artifact.zip -d /opt/hrms
rm -f /tmp/hrms-demo-artifact.zip
cp -a /opt/hrms/frontend/. /var/www/hrms/
chown -R root:root /opt/hrms /var/www/hrms
chmod -R a+rX /opt/hrms /var/www/hrms

set +x
aws secretsmanager get-secret-value --secret-id __DATABASE_SECRET_ARN__ --query SecretString --output text --region __REGION__ > /etc/hrms/db-secret.json
python3 - <<'PY'
import json
from pathlib import Path

secret = json.loads(Path('/etc/hrms/db-secret.json').read_text())
entries = {
    'SPRING_DATASOURCE_USERNAME': secret['username'],
    'SPRING_DATASOURCE_PASSWORD': secret['password'],
    'SPRING_DATASOURCE_URL_ATTENDANCE': '__ATTENDANCE_DATABASE_URL__',
    'SPRING_DATASOURCE_URL_PAYROLL': '__PAYROLL_DATABASE_URL__',
}
with Path('/etc/hrms/db.env').open('w') as env:
    for key, value in entries.items():
        if any(ch in value for ch in '\n\r\x00'):
            raise ValueError('Invalid character in database configuration')
        safe = value.replace('\\', '\\\\').replace('"', '\\"')
        env.write(f'{key}="{safe}"\n')
Path('/etc/hrms/db-secret.json').unlink()
PY
chown root:hrms-db /etc/hrms/db.env
chmod 0640 /etc/hrms/db.env

cat > /etc/systemd/system/hrms-eureka.service <<'UNIT'
[Unit]
Description=HRMS Eureka discovery service
After=network-online.target
Wants=network-online.target
[Service]
User=hrms-eureka
Environment=SERVER_PORT=8761
ExecStart=/usr/bin/java -Xms32m -Xmx256m -XX:+UseSerialGC -jar /opt/hrms/eureka.jar
Restart=on-failure
RestartSec=10
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/systemd/system/hrms-attendance.service <<'UNIT'
[Unit]
Description=HRMS employee and attendance service
After=network-online.target hrms-eureka.service
Requires=hrms-eureka.service
[Service]
User=hrms-attendance
SupplementaryGroups=hrms-db
EnvironmentFile=/etc/hrms/db.env
Environment=SERVER_PORT=8081
Environment=EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://127.0.0.1:8761/eureka/
Environment=EUREKA_INSTANCE_PREFER_IP_ADDRESS=true
ExecStart=/usr/bin/java -Xms32m -Xmx256m -XX:+UseSerialGC -Dspring.datasource.url=${SPRING_DATASOURCE_URL_ATTENDANCE} -jar /opt/hrms/attendance.jar
Restart=on-failure
RestartSec=10
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/systemd/system/hrms-payroll.service <<'UNIT'
[Unit]
Description=HRMS payroll service
After=network-online.target hrms-eureka.service
Requires=hrms-eureka.service
[Service]
User=hrms-payroll
SupplementaryGroups=hrms-db
EnvironmentFile=/etc/hrms/db.env
Environment=SERVER_PORT=8082
Environment=SPRING_APPLICATION_NAME=payroll-service
Environment=SPRING_JPA_HIBERNATE_DDL_AUTO=update
Environment=EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://127.0.0.1:8761/eureka/
Environment=EUREKA_INSTANCE_PREFER_IP_ADDRESS=true
ExecStart=/usr/bin/java -Xms32m -Xmx256m -XX:+UseSerialGC -Dspring.datasource.url=${SPRING_DATASOURCE_URL_PAYROLL} -jar /opt/hrms/payroll.jar
Restart=on-failure
RestartSec=10
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/systemd/system/hrms-gateway.service <<'UNIT'
[Unit]
Description=HRMS API gateway
After=network-online.target hrms-eureka.service hrms-attendance.service hrms-payroll.service
Requires=hrms-eureka.service hrms-attendance.service hrms-payroll.service
[Service]
User=hrms-gateway
Environment=SERVER_PORT=8080
Environment=EUREKA_CLIENT_SERVICEURL_DEFAULTZONE=http://127.0.0.1:8761/eureka/
Environment=EUREKA_INSTANCE_PREFER_IP_ADDRESS=true
ExecStart=/usr/bin/java -Xms32m -Xmx256m -XX:+UseSerialGC -jar /opt/hrms/gateway.jar
Restart=on-failure
RestartSec=10
[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/nginx/sites-available/hrms <<'NGINX'
server {
    listen 80 default_server;
    server_name _;
    root /var/www/hrms;
    index index.html;
    client_max_body_size 10m;
    location /v1/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_read_timeout 60s;
    }
    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_read_timeout 60s;
    }
    location / {
        try_files $uri $uri/ /index.html;
    }
}
NGINX
rm -f /etc/nginx/sites-enabled/default
ln -sf /etc/nginx/sites-available/hrms /etc/nginx/sites-enabled/hrms
systemctl daemon-reload
systemctl enable --now hrms-eureka.service
systemctl enable --now hrms-attendance.service hrms-payroll.service
systemctl enable --now hrms-gateway.service
systemctl enable nginx
systemctl restart nginx
