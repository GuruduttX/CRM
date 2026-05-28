# High-Scale CRM Integration & Scaling Strategy

This document outlines the architectural roadmap to transition from a single-source CRM to a **Distributed High-Throughput Centralized CRM** capable of handling millions of leads per day across multiple external sources.

## 1. The "Million Lead" Challenge
Scaling to millions of leads per day creates three primary bottlenecks:
1.  **Ingestion Bottleneck:** API timeouts when fetching from 50+ external sources simultaneously.
2.  **Processing Bottleneck:** Database locking and slow-down during heavy write operations.
3.  **Concurrency Bottleneck:** Real-time UI updates failing when 10,000+ new leads arrive per hour.

## 2. Proposed Architecture: The "Buffer & Worker" Model

To handle this scale, we must move away from "Direct Fetching" and use an **Asynchronous Queue-Based Architecture**.

### A. Ingestion Layer (The Entry Point)
*   **Webhooks over Fetching:** Encourage Old CRMs to "Push" data via Webhooks rather than us "Fetching" it. Pushing is more efficient and provides real-time data.
*   **API Gateway:** Use a lightweight gateway (like Nginx or AWS API Gateway) to receive incoming leads and immediately dump them into a **Message Queue**.

### B. Messaging Layer (The Buffer)
*   **Message Queue (Redis/RabbitMQ/Kafka):** Incoming leads are stored in a queue. This acts as a "shock absorber." If 100,000 leads arrive in 1 second, the queue holds them and prevents the database from crashing.
*   **Persistence:** Leads are acknowledged only after they are safely in the queue.

### C. Worker Layer (The Processing Engine)
*   **Distributed Workers:** Small, independent "Worker" processes (Node.js/Go) pull leads from the queue one by one.
*   **Deduplication:** Before saving, workers check **Redis (In-memory cache)** for the lead's `phone` or `email`. Checking Redis takes <1ms, whereas checking the main Database takes 50-100ms.
*   **Validation & Enrichment:** Workers clean the data, format phone numbers, and determine which Sales Executive should get the lead based on "Auto-Assignment Rules."

### D. Data Layer (The Storage)
*   **Database Sharding/Partitioning:** Use PostgreSQL with table partitioning (e.g., by month or by source) to keep indexes small and queries fast.
*   **Read/Write Segregation:** Use a "Primary" database for writes (Lead Creation) and "Replica" databases for the Dashboard UI. This ensures that a heavy report doesn't slow down lead ingestion.

---

## 3. Technical Roadmap

| Phase | Focus | Technologies |
| :--- | :--- | :--- |
| **Phase 1** | **Direct Sync** | Next.js API Routes, Prisma/PostgreSQL, Basic Cron Jobs. |
| **Phase 2** | **Buffered Ingestion** | Redis for deduplication, BullMQ for basic queuing. |
| **Phase 3** | **Event-Driven** | Apache Kafka or AWS SQS, Microservices for assignment & notifications. |
| **Phase 4** | **Data Warehouse** | Moving old leads (>1 year) to BigQuery or Snowflake for long-term reporting. |

---

## 4. Best Practices for Future Implementation

### 1. The "First Look" Rule (Deduplication)
Never query the main DB to check for duplicates. Maintain a Bloom Filter or a Redis Set of hashes (e.g., `sha256(phone + source)`) to instantly reject 90% of duplicate traffic.

### 2. Bulk Inserts
Instead of doing 1,000 individual `INSERT` commands, the workers should batch leads and perform a single `INSERT INTO leads (...) VALUES (...), (...), ...` every 5 seconds.

### 3. Graceful Degradation
If the main CRM database is undergoing maintenance, the **Message Queue** should continue to collect leads from external APIs. Once the DB is back up, the workers will automatically "drain" the queue and sync everything.

### 4. Circuit Breakers
If an external CRM API (e.g., Ayodhya CRM) is down or returning errors, our system should "open the circuit" and stop trying to fetch from it for 5 minutes to avoid wasting server resources.

---

## 5. Current Selected Path: Approach 3 (Database-Only Hybrid)

Based on current requirements for security, cost-efficiency, and ease of transition, we have selected **Approach 3** for the initial rollout. This allows us to handle tens of thousands of leads securely within our own infrastructure before graduating to an external queue (Approach 2) in the future.

### The Data Pipeline (Phase 1)

1. **Website Form**
   ↓
2. **Old CRM**
   ↓
3. **API Fetch (Cron) / Webhook**
   ↓
4. **Central CRM Server** (Next.js API Route)
   ↓
5. **Deduplication Check** (Direct DB/Context Check)
   ↓
6. **Assignment (Logic Engine)** (Assigns to Rahul, Aman, etc.)
   ↓
7. **PostgreSQL / Main DB** (Saves lead)
   ↓
8. **Dashboard (Real-time UI)** (Refreshes/Polls for new leads)

### Architecture Diagram

```mermaid
graph TD
    WF[Website Form] -->|Submits| OldCRM[Old CRM]
    OldCRM -->|Push/Pull| API[Central CRM API]
    
    API -->|Check| Dedup{Deduplication (DB Query)}
    Dedup -->|Duplicate| Drop[Ignore/Update]
    Dedup -->|New| Assign[Existing Assignment Logic]
    
    Assign -->|Write| DB[(Main PostgreSQL DB)]
    DB -->|Short-Polling/Refresh| UI[Sales Dashboard]
```

