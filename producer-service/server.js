const express = require('express');
const amqp = require('amqplib');
const client = require('prom-client'); // <--- Import this

const app = express();
app.use(express.json());

const PORT = 3000;
const QUEUE_NAME = 'task_queue';
const AMQP_URL = process.env.AMQP_URL || 'amqp://rabbitmq';

// --- METRICS SETUP ---
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics(); // Collects CPU, Memory, etc.

const taskCounter = new client.Counter({
  name: 'producer_tasks_sent_total',
  help: 'Total number of tasks sent to the queue'
});
// ---------------------

let channel;
let connection;

async function connectRabbitMQ() {
    try {
        connection = await amqp.connect(AMQP_URL);
        channel = await connection.createChannel();
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        console.log("✅ Connected to RabbitMQ");
    } catch (error) {
        console.error("❌ RabbitMQ Connection Error:", error);
        setTimeout(connectRabbitMQ, 5000);
    }
}
connectRabbitMQ();

app.post('/task', async (req, res) => {
    const { task } = req.body;
    if (!channel) return res.status(500).json({ error: "RabbitMQ not connected" });

    const message = JSON.stringify({ task, date: new Date() });
    channel.sendToQueue(QUEUE_NAME, Buffer.from(message), { persistent: true });

    // Increment the metric
    taskCounter.inc(); 

    console.log(`[Producer] Sent task: ${task}`);
    res.json({ status: 'Task received', task });
});

// Expose metrics endpoint for Prometheus to scrape
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
});

app.listen(PORT, () => {
    console.log(`🚀 Producer Service running on port ${PORT}`);
});