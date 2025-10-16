# Database Documentation

## Overview

The Logistic Platform uses **PostgreSQL** as the primary database with **TypeORM** for ORM capabilities. The database schema follows a **snake_case** naming convention for all tables and columns.

## Technology Stack

- **Database**: PostgreSQL 14+
- **ORM**: TypeORM 0.3.x
- **Migration Strategy**: TypeORM CLI migrations (no synchronize)
- **Naming Convention**: Snake case (enforced via `SnakeNamingStrategy`)
- **Primary Keys**: UUID v4
- **Timestamps**: PostgreSQL `timestamptz` type
- **Soft Deletes**: Enabled on all entities via `deleted_at` column

## Database Schema

### Core Entities

#### Users (`users`)
User accounts for shippers, carriers, and admins.

**Columns**:
- `id` (UUID, PK)
- `email` (VARCHAR 255, unique)
- `password_hash` (VARCHAR 255)
- `first_name` (VARCHAR 100)
- `last_name` (VARCHAR 100)
- `phone` (VARCHAR 20, nullable)
- `role` (ENUM: shipper, carrier, admin)
- `status` (ENUM: active, inactive, suspended)
- `company_id` (UUID, FK → companies, nullable)
- `email_verified` (BOOLEAN, default: false)
- `last_login_at` (TIMESTAMPTZ, nullable)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)
- `deleted_at` (TIMESTAMPTZ, nullable)

**Relationships**:
- Belongs to: Company
- Has many: Shipments, Bids, Reviews (given/received), Messages (sent/received)

#### Companies (`companies`)
Shipper, carrier, or broker companies.

**Columns**:
- `id` (UUID, PK)
- `name` (VARCHAR 255)
- `company_type` (ENUM: shipper, carrier, broker)
- `tax_id` (VARCHAR 50, nullable)
- `mc_number` (VARCHAR 50, nullable) - Motor Carrier Number
- `dot_number` (VARCHAR 50, nullable) - Department of Transportation Number
- Address fields: `address_line1`, `address_line2`, `city`, `state`, `postal_code`, `country`
- `phone` (VARCHAR 20, nullable)
- `email` (VARCHAR 255, nullable)
- `verified` (BOOLEAN, default: false)
- Timestamps

**Relationships**:
- Has many: Users, Vehicles, Drivers

### Operations

#### Vehicles (`vehicles`)
Carrier vehicles used for shipments.

**Columns**:
- `id` (UUID, PK)
- `company_id` (UUID, FK → companies)
- `vehicle_number` (VARCHAR 50)
- `vehicle_type` (ENUM: dry_van, reefer, flatbed, tanker, step_deck, lowboy, box_truck)
- `make`, `model` (VARCHAR 50)
- `year` (INTEGER)
- `license_plate` (VARCHAR 20, nullable)
- `vin` (VARCHAR 50, nullable)
- `capacity_weight` (DECIMAL 10,2, nullable)
- `capacity_volume` (DECIMAL 10,2, nullable)
- `status` (ENUM: available, in_use, maintenance, retired)
- Timestamps

**Relationships**:
- Belongs to: Company
- Has many: Matches

#### Drivers (`drivers`)
Carrier drivers assigned to shipments.

**Columns**:
- `id` (UUID, PK)
- `company_id` (UUID, FK → companies)
- `first_name`, `last_name` (VARCHAR 100)
- `license_number` (VARCHAR 50, nullable)
- `license_state` (VARCHAR 50, nullable)
- `license_expiry` (DATE, nullable)
- `phone` (VARCHAR 20, nullable)
- `email` (VARCHAR 255, nullable)
- `status` (ENUM: available, on_duty, off_duty, inactive)
- Timestamps

**Relationships**:
- Belongs to: Company
- Has many: Matches

### Shipping

#### Shipments (`shipments`)
Freight shipments posted by shippers.

**Columns**:
- `id` (UUID, PK)
- `shipper_id` (UUID, FK → users)
- `shipment_number` (VARCHAR 100, unique)
- `status` (ENUM: draft, posted, bidding, matched, in_transit, delivered, cancelled)
- `description` (TEXT, nullable)
- Origin: `origin_address`, `origin_city`, `origin_state`, `origin_postal_code`
- Destination: `destination_address`, `destination_city`, `destination_state`, `destination_postal_code`
- `pickup_date` (TIMESTAMPTZ)
- `delivery_date` (TIMESTAMPTZ)
- `weight` (DECIMAL 10,2)
- `volume` (DECIMAL 10,2, nullable)
- `distance_miles` (DECIMAL 10,2, nullable)
- `estimated_cost` (DECIMAL 12,2, nullable)
- Timestamps

**Relationships**:
- Belongs to: User (shipper)
- Has many: Bids, Documents, TrackingEvents
- Has one: Match

#### Bids (`bids`)
Carrier bids on shipments.

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments)
- `carrier_id` (UUID, FK → users)
- `bid_amount` (DECIMAL 12,2)
- `status` (ENUM: pending, accepted, rejected, withdrawn, expired)
- `notes` (TEXT, nullable)
- `expires_at` (TIMESTAMPTZ, nullable)
- `accepted_at` (TIMESTAMPTZ, nullable)
- Timestamps

**Relationships**:
- Belongs to: Shipment, User (carrier)

#### Matches (`matches`)
Accepted shipment-carrier matches.

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments, unique)
- `bid_id` (UUID, FK → bids)
- `vehicle_id` (UUID, FK → vehicles, nullable)
- `driver_id` (UUID, FK → drivers, nullable)
- `status` (ENUM: confirmed, in_progress, completed, cancelled)
- `agreed_price` (DECIMAL 12,2)
- `pickup_confirmed_at` (TIMESTAMPTZ, nullable)
- `delivery_confirmed_at` (TIMESTAMPTZ, nullable)
- Timestamps

**Relationships**:
- Belongs to: Shipment (one-to-one), Bid, Vehicle, Driver
- Has one: Contract

#### Contracts (`contracts`)
Legal contracts for matched shipments.

**Columns**:
- `id` (UUID, PK)
- `match_id` (UUID, FK → matches, unique)
- `contract_number` (VARCHAR 100, unique)
- `status` (ENUM: active, completed, cancelled, disputed)
- `terms` (TEXT)
- `total_amount` (DECIMAL 12,2)
- `signed_at` (TIMESTAMPTZ)
- `completed_at` (TIMESTAMPTZ, nullable)
- Timestamps

**Relationships**:
- Belongs to: Match (one-to-one)
- Has many: Payments

### Supporting

#### Documents (`documents`)
Shipment-related documents (BOL, POD, invoices, etc.).

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments)
- `document_type` (ENUM: bol, pod, invoice, receipt, insurance, permit, other)
- `file_name` (VARCHAR 255)
- `file_url` (VARCHAR 500)
- `mime_type` (VARCHAR 50, nullable)
- `file_size` (INTEGER, nullable)
- `uploaded_by` (UUID, nullable)
- Timestamps

**Relationships**:
- Belongs to: Shipment

#### Tracking Events (`tracking_events`)
Real-time shipment tracking events.

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments)
- `event_type` (ENUM: shipment_created, bid_placed, bid_accepted, pickup_scheduled, in_transit, location_update, delivered, exception)
- `description` (TEXT, nullable)
- `latitude`, `longitude` (DECIMAL 10,7, nullable)
- `location_name` (VARCHAR 255, nullable)
- `event_timestamp` (TIMESTAMPTZ)
- `metadata` (JSONB, nullable)
- Timestamps

**Relationships**:
- Belongs to: Shipment

### Financial

#### Payments (`payments`)
Shipper payments to platform.

**Columns**:
- `id` (UUID, PK)
- `contract_id` (UUID, FK → contracts)
- `payment_number` (VARCHAR 100, unique)
- `amount` (DECIMAL 12,2)
- `status` (ENUM: pending, processing, completed, failed, refunded)
- `payment_method` (ENUM: credit_card, ach, wire, check, cash)
- `transaction_id` (VARCHAR 255, nullable)
- `processed_at` (TIMESTAMPTZ, nullable)
- `notes` (TEXT, nullable)
- Timestamps

**Relationships**:
- Belongs to: Contract
- Has many: LedgerEntries

#### Ledger Entries (`ledger_entries`)
Double-entry accounting ledger.

**Columns**:
- `id` (UUID, PK)
- `payment_id` (UUID, FK → payments, nullable)
- `entry_type` (ENUM: debit, credit)
- `account_type` (ENUM: revenue, expense, asset, liability, equity)
- `account_code` (VARCHAR 100)
- `amount` (DECIMAL 12,2)
- `description` (TEXT, nullable)
- `reference_number` (VARCHAR 255, nullable)
- `transaction_date` (TIMESTAMPTZ)
- Timestamps

**Relationships**:
- Belongs to: Payment (optional)

#### Payouts (`payouts`)
Platform payouts to carriers.

**Columns**:
- `id` (UUID, PK)
- `carrier_id` (UUID, FK → users)
- `payout_number` (VARCHAR 100, unique)
- `amount` (DECIMAL 12,2)
- `status` (ENUM: pending, processing, completed, failed, cancelled)
- `transaction_id` (VARCHAR 255, nullable)
- `processed_at` (TIMESTAMPTZ, nullable)
- `notes` (TEXT, nullable)
- Timestamps

### Governance

#### Disputes (`disputes`)
Shipment/payment disputes.

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments)
- `reported_by` (UUID, FK → users)
- `dispute_type` (ENUM: payment, delivery, damage, service, other)
- `status` (ENUM: open, investigating, resolved, closed)
- `description` (TEXT)
- `resolution` (TEXT, nullable)
- `resolved_at` (TIMESTAMPTZ, nullable)
- `resolved_by` (UUID, nullable)
- Timestamps

#### Reviews (`reviews`)
User reviews after shipment completion.

**Columns**:
- `id` (UUID, PK)
- `shipment_id` (UUID, FK → shipments)
- `reviewer_id` (UUID, FK → users)
- `reviewed_user_id` (UUID, FK → users)
- `rating` (INTEGER, 1-5)
- `comment` (TEXT, nullable)
- Timestamps

**Relationships**:
- Belongs to: User (reviewer), User (reviewed)

#### Messages (`messages`)
In-app messaging between users.

**Columns**:
- `id` (UUID, PK)
- `sender_id` (UUID, FK → users)
- `recipient_id` (UUID, FK → users)
- `shipment_id` (UUID, FK → shipments, nullable)
- `subject` (VARCHAR 255)
- `body` (TEXT)
- `status` (ENUM: sent, delivered, read)
- `read_at` (TIMESTAMPTZ, nullable)
- Timestamps

**Relationships**:
- Belongs to: User (sender), User (recipient)

## Entity Relationship Diagram

```
users ────┬─── shipments ───┬─── bids
          │                 │
          │                 ├─── documents
          │                 │
          │                 ├─── tracking_events
          │                 │
          │                 └─── match (1:1) ─── contract ─── payments ─── ledger_entries
          │
          └─── companies ───┬─── vehicles ─┐
                            │              ├─── match
                            └─── drivers ──┘

users ─── reviews (given/received)
users ─── messages (sent/received)
users ─── payouts (carriers)
shipments ─── disputes
```

## Database Connection

### Environment Variables

Connection via connection string:
```bash
DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
```

Or individual parameters:
```bash
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=logistic_db
DATABASE_SSL=false
DATABASE_POOL_SIZE=10
```

### Configuration

Database configuration is in `src/database/datasource.ts`:
- Uses `SnakeNamingStrategy` for snake_case naming
- Migrations directory: `src/database/migrations`
- Entities directory: `src/database/entities`
- Synchronize: **disabled** (migrations only)
- Connection pooling enabled

## Migrations

### Commands

```bash
# Generate a new migration from entity changes
pnpm db:generate

# Create an empty migration file
pnpm db:create

# Run pending migrations
pnpm db:migrate

# Revert last migration
pnpm db:revert
```

### Migration Workflow

1. **Modify entities** in `src/database/entities/`
2. **Generate migration**: `pnpm db:generate`
   - TypeORM compares entities vs database
   - Generates SQL diff as migration file
3. **Review migration** in `src/database/migrations/`
   - Check SQL statements
   - Add custom SQL if needed
4. **Run migration**: `pnpm db:migrate`
5. **Commit** migration file to version control

### Migration Best Practices

- ✅ Always review generated migrations before running
- ✅ Test migrations in development first
- ✅ Use transactions for data migrations
- ✅ Add indexes for foreign keys and frequently queried columns
- ✅ Keep migrations small and focused
- ❌ Never edit a migration after it's been deployed
- ❌ Never use `synchronize: true` in production

## Seeds

Seed database with test data:

```bash
pnpm db:seed
```

Seed script location: `src/database/seeds/run-seeds.ts`

### Creating Seed Scripts

Example seed structure:
```typescript
// src/database/seeds/users.seed.ts
export async function seedUsers(dataSource: DataSource) {
  const userRepo = dataSource.getRepository(User);
  
  await userRepo.save([
    {
      email: 'shipper@example.com',
      password_hash: await hashPassword('password123'),
      first_name: 'John',
      last_name: 'Doe',
      role: UserRole.SHIPPER,
    },
    // ... more users
  ]);
}
```

## Local Development Setup

### Prerequisites

- PostgreSQL 14+ installed locally
- pnpm package manager

### Setup Steps

1. **Install PostgreSQL**
   ```bash
   # macOS
   brew install postgresql@14
   brew services start postgresql@14
   
   # Ubuntu/Debian
   sudo apt install postgresql-14
   sudo systemctl start postgresql
   
   # Windows
   # Download installer from postgresql.org
   ```

2. **Create database**
   ```bash
   psql postgres
   CREATE DATABASE logistic_db;
   CREATE USER logistic_user WITH ENCRYPTED PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE logistic_db TO logistic_user;
   \q
   ```

3. **Configure environment**
   ```bash
   cd apps/backend
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Run migrations**
   ```bash
   pnpm db:migrate
   ```

5. **Seed database** (optional)
   ```bash
   pnpm db:seed
   ```

6. **Start application**
   ```bash
   pnpm dev
   ```

## Docker Setup

### Using Docker Compose

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: logistic_db
      POSTGRES_USER: logistic_user
      POSTGRES_PASSWORD: logistic_pass
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Start database:
```bash
docker-compose up -d postgres
```

## Production Considerations

### Performance

- **Indexes**: Ensure foreign keys and frequently queried columns are indexed
- **Connection Pooling**: Configure `DATABASE_POOL_SIZE` based on load (default: 10)
- **Query Optimization**: Use `query.explain()` for slow queries
- **Read Replicas**: Consider read replicas for reporting queries

### Security

- **SSL/TLS**: Enable `DATABASE_SSL=true` in production
- **Credentials**: Use secrets manager (AWS Secrets Manager, HashiCorp Vault)
- **Least Privilege**: Database user should only have necessary permissions
- **Network**: Restrict database access to application servers only

### Backup & Recovery

- **Automated Backups**: Daily backups with point-in-time recovery
- **Retention**: 30-day backup retention minimum
- **Testing**: Regularly test backup restoration
- **Disaster Recovery**: Document recovery procedures

### Monitoring

- **Connection Pool**: Monitor active/idle connections
- **Slow Queries**: Log queries > 1 second
- **Disk Usage**: Alert at 80% capacity
- **Replication Lag**: Monitor if using read replicas

## Troubleshooting

### Connection Issues

```bash
# Test database connection
psql "postgresql://user:password@host:port/database"

# Check if PostgreSQL is running
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Check connection from Node.js
pnpm typeorm query "SELECT NOW()"
```

### Migration Issues

```bash
# Check migration status
pnpm typeorm migration:show

# Revert last migration if needed
pnpm db:revert

# Drop schema and recreate (development only!)
pnpm typeorm schema:drop
pnpm db:migrate
```

### Common Errors

**Error: "relation does not exist"**
- Solution: Run migrations with `pnpm db:migrate`

**Error: "password authentication failed"**
- Solution: Check `DATABASE_USER` and `DATABASE_PASSWORD` in `.env`

**Error: "too many clients"**
- Solution: Reduce `DATABASE_POOL_SIZE` or increase PostgreSQL `max_connections`

## Additional Resources

- [TypeORM Documentation](https://typeorm.io/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [NestJS TypeORM Integration](https://docs.nestjs.com/techniques/database)

