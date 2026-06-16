# RabbitMQ Notification Demo

A beginner-friendly example of RabbitMQ using **1 producer** and **2 consumers** via a **fanout exchange** (pub/sub pattern).

When the producer sends a notification, **both** consumers (email + sms) receive a copy — just like a real notification system where one event triggers multiple downstream services.

## Architecture

```
                    ┌──> [queue.email] ──> email-consumer.js  (prints "Email sent")
producer.js ──> [exchange: notifications] (fanout)
                    └──> [queue.sms]   ──> sms-consumer.js    (prints "SMS sent")
```

## Prerequisites

You need these installed:

- **Node.js** v18 or newer — check with `node -v`
- **Docker Desktop** (running) — check with `docker -v`

## Project Structure

| File | Purpose |
|---|---|
| `package.json` | Declares `amqplib` (RabbitMQ client) and `concurrently` (runs all 3 scripts at once) |
| `docker-compose.yml` | Spins up RabbitMQ broker with the management UI |
| `producer.js` | Publishes a notification every 2 seconds |
| `email-consumer.js` | Listens on `queue.email`, "sends" an email |
| `sms-consumer.js` | Listens on `queue.sms`, "sends" an SMS |

## One-Time Setup

From inside this folder:

```bash
npm install
```

This installs `amqplib` and `concurrently` into `node_modules/`.

## How to Run

### Step 1 — Start the RabbitMQ broker

```bash
docker compose up -d
```

First run pulls the `rabbitmq:3-management` image (~200 MB, takes a minute). After that, it starts instantly.

Verify it's running:

```bash
docker ps
```

You should see a `rabbitmq` container with ports `5672` and `15672`.

### Step 2 — Open the management UI

Browser: **http://localhost:15672**
- **Username:** `guest`
- **Password:** `guest`

### Step 3 — Start the app

```bash
npm start
```

This runs the producer and both consumers in one terminal, color-coded by process.

Expected output (looping every 2 seconds):

```
[email]    [email-consumer] waiting for notifications...
[sms]      [sms-consumer] waiting for notifications...
[producer] [producer] sent notification #1
[email]    [email-consumer] >> sending EMAIL for "New order placed" (id=1)
[sms]      [sms-consumer] >> sending SMS for "New order placed" (id=1)
```

The **same id appears in both consumers** — that's the fanout broadcast in action.

### Step 4 — Check the UI while it runs

Refresh **http://localhost:15672**:
- **Queues and Streams** tab → `queue.email` and `queue.sms` now exist
- **Exchanges** tab → click `notifications` → both queues are bound to it

## How to Stop

### Stop the Node apps

In the terminal where `npm start` is running, press:

```
Ctrl + C
```

All three processes stop together.

### Stop the broker

```bash
docker compose down
```

Verify with `docker ps` — should be empty.

## Run Again Later

After the first setup, you only need:

```bash
docker compose up -d
npm start
```

No need to re-run `npm install`.

## Cheat Sheet

| What | Command |
|---|---|
| Install deps (once) | `npm install` |
| Start broker | `docker compose up -d` |
| Run all 3 apps | `npm start` |
| Run only producer | `npm run producer` |
| Run only email consumer | `npm run email` |
| Run only sms consumer | `npm run sms` |
| Stop apps | `Ctrl + C` |
| Stop broker | `docker compose down` |
| Web UI | http://localhost:15672 (guest/guest) |

## Things to Try

1. **Stop the email consumer** while the producer keeps running. Watch `queue.email` grow in the UI — RabbitMQ buffers messages until a consumer comes back. Restart it and it drains the backlog.
2. **Run a second instance** of `email-consumer.js` in a new terminal. Both share `queue.email`, so messages round-robin between them (work queue pattern).
3. **Change the exchange type** from `fanout` to `direct` in all 3 files and use a routing key — only matching queues will receive messages.
