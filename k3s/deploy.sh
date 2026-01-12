#!/bin/bash

# Build Docker Images
echo "🔨 Building Docker Images..."
docker build -t producer-service:latest ./producer-service
docker build -t worker-service:latest ./worker-service

# Import images to k3d
echo "📦 Importing images to k3d..."
k3d image import producer-service:latest -c microservices
k3d image import worker-service:latest -c microservices

# Apply Kubernetes manifests
echo "🚀 Deploying to k3d..."
kubectl apply -f k3s/namespace.yaml
kubectl apply -f k3s/rabbitmq.yaml
kubectl apply -f k3s/rabbitmq-exporter.yaml
kubectl apply -f k3s/producer.yaml
kubectl apply -f k3s/worker.yaml
kubectl apply -f k3s/prometheus.yaml
kubectl apply -f k3s/grafana.yaml

echo ""
echo "✅ Deployment Complete!"
echo ""
echo "📊 Access URLs (k3d mapped ports):"
echo "  • Producer API: http://localhost:30000"
echo "  • Prometheus:   http://localhost:30090"
echo "  • Grafana:      http://localhost:30030 (admin/admin)"
echo "  • RabbitMQ UI:  kubectl port-forward -n microservices-rabbitmq svc/rabbitmq 15672:15672"
echo ""
echo "📝 Check status:"
echo "  kubectl get pods -n microservices-rabbitmq"
