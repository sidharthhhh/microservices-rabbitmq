# 🐰 Microservices RabbitMQ on Kubernetes (k3s)

A complete guide to deploying a Node.js microservices architecture with RabbitMQ, Prometheus, and Grafana on Kubernetes.

---

## 📂 Project Structure & File Guide

Here is a detailed breakdown of every file in the `k3s/` directory and its role in the cluster.

| File | Type | Purpose & Details |
|------|------|-------------------|
| **`namespace.yaml`** | `Namespace` | Creates an isolated environment (`microservices-rabbitmq`) for all our resources. This prevents conflicts with other apps in the cluster. |
| **`rabbitmq.yaml`** | `StatefulSet` | Deploys RabbitMQ. Uses a **StatefulSet** instead of a Deployment because it needs a stable network identity and persistent storage (`/var/lib/rabbitmq`) to ensure messages aren't lost if the pod restarts. |
| **`producer.yaml`** | `Deployment` | Deploys the Producer Service. It creates a `ReplicaSet` to ensure 1 copy is always running. Includes **Liveness Probes** (health checks) and exposes port `3000` internally. |
| **`worker.yaml`** | `Deployment` | Deploys the Worker Service. Starts with **2 Replicas** for parallel processing. It connects to RabbitMQ and consumes tasks. Since it's a background worker, it doesn't need an external Service port. |
| **`rabbitmq-exporter.yaml`** | `Deployment` | A "sidecar-like" service that connects to RabbitMQ, fetches metrics (queue depth, message count), and exposes them on port `9419` for Prometheus to scrape. |
| **`prometheus.yaml`** | `Deployment` + `ConfigMap` | Deploys Prometheus for monitoring. The `ConfigMap` contains `prometheus.yml`, telling it to scrape targets (`producer`, `worker`, `exporter`). |
| **`grafana.yaml`** | `Deployment` | Deploys Grafana for visualization. It connects to Prometheus to display dashboards. |
| **`deploy.sh` / `.ps1`** | `Script` | Automates the build process: builds Docker images, imports them into k3s (since k3s can't see local Docker images by default), and applies all manifests. |

---

## 🏗 Architecture & Use Case

### **The Use Case**
This system implements the **"Fire-and-Forget"** messaging pattern, commonly used for:
- **Email/Notification Systems**: API accepts "Send Email" request → returns instantly → Worker sends it later.
- **Image/Video Processing**: User uploads file → Worker processes it in background.
- **Report Generation**: User requests PDF → Worker generates it asynchronously.

### **The Architecture**
```mermaid
graph LR
    User[Clients] -->|HTTP POST| Producer(Producer Service)
    Producer -->|AMQP| RMQ[(RabbitMQ)]
    RMQ -->|AMQP| Worker1(Worker 1)
    RMQ -->|AMQP| Worker2(Worker 2)
    
    subgraph Observability
    Prometheus -->|Scrape| Producer
    Prometheus -->|Scrape| Worker1
    Prometheus -->|Scrape| Worker2
    Prometheus -->|Scrape| Exporter(RabbitMQ Exporter)
    Exporter -->|Fetch| RMQ
    Grafana -->|Query| Prometheus
    end
```

---

## ⚙️ Kubernetes "Superpowers" Explained

How this deployment utilizes Kubernetes native features:

### **1. 🔄 Auto-Healing (Self-Repair)**
Kubernetes automatically fixes issues without human intervention.
- **Liveness Probes**: configured in `producer.yaml` and `worker.yaml`.
    - Kubelet pings `/metrics` every 10 seconds.
    - **Scenario**: If the Producer service crashes or deadlocks, the probe fails. Kubernetes will **kill the container and start a fresh one** automatically.
- **ReplicaSets**:
    - **Scenario**: If a node fails or a Worker pod is deleted by mistake, the ReplicaSet notices the count dropped below 2 and immediately starts a new pod to match the desired state.

### **2. 📈 Scaling (Auto & Manual)**
- **Manual Scaling**: You can instantly add more workers to handle high load.
    ```bash
    kubectl scale deployment worker -n microservices-rabbitmq --replicas=10
    ```
- **Auto-Scaling (HPA)**: (Optional) You can configure a **Horizontal Pod Autoscaler**.
    - **Scenario**: If CPU usage goes > 80% or Queue Depth > 1000, Kubernetes automatically spins up new Worker pods (up to a max limit) and scales them down when load decreases.
    *Note: Requires metrics-server to be installed in k3s.*

### **3. ⏪ Rollbacks (Version Control)**
Kubernetes tracks deployment history, allowing instant undo.
- **Scenario**: You deploy `v2` of the Worker, but it has a bug.
- **Fix**: Rollback to the previous stable version in seconds:
    ```bash
    kubectl rollout undo deployment/worker -n microservices-rabbitmq
    ```
    No downtime, as it performs a rolling update (swaps pods one by one).

### **4. � Persistence (StatefulSet)**
- **Scenario**: Detailed in `rabbitmq.yaml`. If the RabbitMQ pod crashes, it restarts. Because it uses a `StatefulSet` with a `PersistentVolumeClaim`, it reattaches to the **same hard drive (volume)**.
- **Result**: No messages are lost during a restart.

---

## 🚀 Deployment Guide

### **Prerequisites**
1. **k3s installed** & running (`kubectl get nodes`).
2. **Docker installed**.

### **Quick Start**

**For Windows (PowerShell):**
```powershell
.\k3s\deploy.ps1
```

**For Linux/Mac:**
```bash
chmod +x k3s/deploy.sh
./k3s/deploy.sh
```

---

## 🌐 accessing Services

| Service | internal Port | External Access (NodePort/Fwd) | Creds |
|---------|---------------|--------------------------------|-------|
| **Producer API** | `3000` | **http://localhost:30000** | - |
| **Prometheus** | `9090` | **http://localhost:30090** | - |
| **Grafana** | `3000` | **http://localhost:30030** | `admin`/`admin` |
| **RabbitMQ** | `15672` | `kubectl port-forward ...` | `guest`/`guest` |

**RabbitMQ UI Access:**
RabbitMQ is not exposed publicly by default for security. Use port-forwarding:
```bash
kubectl port-forward -n microservices-rabbitmq svc/rabbitmq 15672:15672
```
Then open: http://localhost:15672

---

## � Troubleshooting Commands

| Goal | Command |
|------|---------|
| **Check Status** | `kubectl get pods -n microservices-rabbitmq` |
| **View Logs** | `kubectl logs -f deployment/worker -n microservices-rabbitmq` |
| **Inspect Pod** | `kubectl describe pod <pod-name> -n microservices-rabbitmq` |
| **Shell Access** | `kubectl exec -it <pod-name> -n microservices-rabbitmq -- sh` |
| **Hard Restart** | `kubectl rollout restart deployment/producer -n microservices-rabbitmq` |
| **Clean Up** | `kubectl delete namespace microservices-rabbitmq` |

---

## 📜 License
MIT License
