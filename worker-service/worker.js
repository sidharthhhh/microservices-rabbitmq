const amqp = require('amqplib');
const client = require('prom-client');
const express = require('express'); // Need express for the metrics page

const app = express();
const METRICS_PORT = 3001; // Different port than Producer
const QUEUE_NAME = 'task_queue';
const AMQP_URL = process.env.AMQP_URL || 'amqp://rabbitmq';

// --- METRICS SETUP ---
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

const tasksProcessedCounter = new client.Counter({
  name: 'worker_tasks_processed_total',
  help: 'Total number of tasks processed by the worker'
});

// Server for Prometheus to scrape
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
});

app.listen(METRICS_PORT, () => {
    console.log(`📊 Worker Metrics running on port ${METRICS_PORT}`);
});
// ---------------------

async function startWorker() {
    try {
        const connection = await amqp.connect(AMQP_URL);
        const channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        channel.prefetch(1); 

        console.log("👷 Worker Service waiting for messages...");

        channel.consume(QUEUE_NAME, (msg) => {
            if (msg !== null) {
                const content = JSON.parse(msg.content.toString());
                console.log(`[Worker] Received: ${content.task}`);

                setTimeout(() => {
                    console.log(`[Worker] ✅ Done: ${content.task}`);
                    
                    // Increment Metric
                    tasksProcessedCounter.inc();
                    
                    channel.ack(msg);
                }, 2000);
            }
        });
    } catch (error) {
        console.error("❌ Worker Error:", error);
        setTimeout(startWorker, 5000);
    }
}
startWorker();