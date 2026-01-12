# Build Docker Images
Write-Host "Building Docker Images..." -ForegroundColor Green
docker build -t producer-service:latest ./producer-service
docker build -t worker-service:latest ./worker-service

# Import images to k3d (Much easier!)
Write-Host "Importing images to k3d..." -ForegroundColor Green
k3d image import producer-service:latest -c microservices
k3d image import worker-service:latest -c microservices

# Apply Kubernetes manifests
Write-Host "Deploying to k3d..." -ForegroundColor Green
kubectl apply -f k3s/namespace.yaml
kubectl apply -f k3s/rabbitmq.yaml
kubectl apply -f k3s/rabbitmq-exporter.yaml
kubectl apply -f k3s/producer.yaml
kubectl apply -f k3s/worker.yaml
kubectl apply -f k3s/prometheus.yaml
kubectl apply -f k3s/grafana.yaml

Write-Host ""
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Access URLs (k3d mapped ports):" -ForegroundColor Cyan
Write-Host "  - Producer API: http://localhost:30000"
Write-Host "  - Prometheus:   http://localhost:30090"
Write-Host "  - Grafana:      http://localhost:30030 (admin/admin)"
Write-Host "  - RabbitMQ UI:  kubectl port-forward -n microservices-rabbitmq svc/rabbitmq 15672:15672"
Write-Host ""
Write-Host "Check status:" -ForegroundColor Yellow
Write-Host "  kubectl get pods -n microservices-rabbitmq"
