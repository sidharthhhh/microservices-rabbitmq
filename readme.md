🚀 Microservices Application with RabbitMQ, Docker & Observability

A production-style microservices architecture built using Node.js,
RabbitMQ, Docker, and a full Observability stack using Prometheus &
Grafana.

This project demonstrates the Fire-and-Forget messaging pattern, where a
Producer service offloads heavy tasks to RabbitMQ, and a Worker service
processes them asynchronously in the background. A full monitoring suite
is included to observe queue depth, message throughput, consumer count,
and worker health.

------------------------------------------------------------------------

🏗 Architecture

The system consists of 5 Dockerized services:

1.  Producer Service (Node.js): HTTP API that accepts tasks and pushes
    them into RabbitMQ.
2.  Worker Service (Node.js): Background worker consuming and processing
    tasks asynchronously.
3.  RabbitMQ: Message broker handling publish/subscribe communication.
4.  RabbitMQ Exporter: Converts RabbitMQ metrics to Prometheus format.
5.  Prometheus & Grafana: Monitoring and visualization stack.

------------------------------------------------------------------------

🛠️ Tech Stack

-   Node.js (Express.js)
-   RabbitMQ (AMQP)
-   Docker & Docker Compose
-   Prometheus (Metrics DB)
-   Grafana (Dashboards)
-   amqplib, prom-client

------------------------------------------------------------------------

📂 Project Structure

microservices-rabbitmq/ ├── producer-service/
├── worker-service/
├── docker-compose.yml
├── prometheus.yml
└── README.md

------------------------------------------------------------------------

🚀 Getting Started

Prerequisites

-   Docker Desktop installed & running.

1. Clone & Run

    git clone <your-repo-url>
    cd microservices-rabbitmq
    docker-compose up --build

Wait for:

    [Producer] Connected to RabbitMQ
    [Worker] Connected to RabbitMQ

------------------------------------------------------------------------

🔥 API Testing Guide

✔ 1. Send a Single Task

    curl -X POST http://localhost:3000/task -H "Content-Type: application/json" -d '{"task": "Email Customer"}'

Expected Response:

    {"message": "Task received"}

✔ 2. Send Multiple Tasks Quickly

    for i in {1..5}; do
    curl -X POST http://localhost:3000/task -H "Content-Type: application/json" -d "{"task": "Heavy Work $i"}"
    done

Workers will process tasks one-by-one (or parallel if scaled).

✔ 3. Check Worker Processing Logs

Logs will show:

    [Worker] Processing task: Heavy Work 3

------------------------------------------------------------------------

⚡ Scale Worker Service (Parallel Processing)

    docker-compose up -d --scale worker=3

Now 3 workers consume tasks simultaneously.

------------------------------------------------------------------------

🌐 Service Dashboard URLs

Producer API → http://localhost:3000
RabbitMQ UI → http://localhost:15672 (guest/guest)
Grafana → http://localhost:3001 (admin/admin)
Prometheus → http://localhost:9090

------------------------------------------------------------------------

📊 Grafana Setup (First-Time Only)

1.  Login → admin / admin
2.  Add Data Source:
    URL → http://prometheus:9090
3.  Import Dashboard:
    Grafana Dashboard ID → 4279

------------------------------------------------------------------------

🐛 Troubleshooting

-   Docker not running → Start Docker Desktop
-   Grafana not showing metrics → Use container name (prometheus)
-   RabbitMQ retry loop → Wait 10 seconds; auto-retry enabled

------------------------------------------------------------------------

📜 License

MIT License
