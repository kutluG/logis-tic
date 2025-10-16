# ADR-0002: Tech Stack Selection (NestJS, PostgreSQL, Redis, S3)

**Status:** Accepted  
**Date:** October 2025  
**Deciders:** Development Team, Technical Lead  
**Related ADRs:** [ADR-0001: Modular Monolith](./0001-modular-monolith.md), [ADR-0003: BullMQ](./0003-jobs-bullmq.md)

## Context

We need to select a technology stack for the Logistic marketplace platform that:
- Supports rapid MVP development with strong type safety
- Handles transactional workflows (bidding, payments, contracts)
- Scales to initial production load (1000-5000 req/min)
- Provides mature ecosystem and community support
- Aligns with team expertise (TypeScript/JavaScript)
- Minimizes operational complexity

**Technology Decisions:**
1. Backend Framework
2. Database (relational)
3. Cache & Session Store
4. Object Storage
5. ORM/Query Builder

## Decisions

### 1. Backend Framework: **NestJS 10.x**

**Chosen:** NestJS (Progressive Node.js Framework)

**Alternatives Considered:**
- **Express.js**: Minimalist framework
- **Fastify**: High-performance framework
- **Koa.js**: Lightweight framework by Express creators
- **Hapi.js**: Enterprise framework

**Rationale:**

| Criteria | NestJS | Express | Fastify |
|----------|--------|---------|---------|
| **TypeScript Support** | First-class (built with TS) | Add-on | Add-on |
| **Architecture** | Opinionated (DI, modules) | Unopinionated | Unopinionated |
| **Validation** | Built-in (class-validator) | Manual | Manual |
| **Testing** | Built-in (Jest, e2e) | Manual | Manual |
| **Documentation** | Excellent | Good | Good |
| **Learning Curve** | Moderate | Low | Low |
| **Ecosystem** | Rich (CLI, generators) | Minimal | Growing |

**Key Benefits:**
- **TypeScript-First**: Full type safety, decorators, metadata reflection
- **Dependency Injection**: Clean architecture, testability
- **Module System**: Perfect for modular monolith (see ADR-0001)
- **Built-in Validation**: `class-validator`, `class-transformer`
- **Swagger Integration**: Auto-generate API documentation
- **Testing**: First-class support for unit and e2e tests
- **CLI**: Code generation, scaffolding, plugins
- **Middleware**: Guards, interceptors, pipes for cross-cutting concerns

**Example: Type-Safe Controller**
```typescript
@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new shipment' })
  @ApiResponse({ status: 201, type: ShipmentResponseDto })
  async create(
    @Body() createDto: CreateShipmentDto,
    @Request() req: AuthenticatedRequest,
  ): Promise<ShipmentResponseDto> {
    return this.shipmentsService.create(createDto, req.user.id);
  }
}
```

**Trade-offs:**
- ✅ Strong conventions reduce bikeshedding
- ✅ Rich ecosystem (Passport, TypeORM, Swagger, Bull)
- ⚠️ Steeper learning curve than Express
- ⚠️ More boilerplate than Fastify (acceptable for structure)

---

### 2. Database: **PostgreSQL 14+**

**Chosen:** PostgreSQL (Open-source relational database)

**Alternatives Considered:**
- **MySQL/MariaDB**: Popular open-source RDBMS
- **MongoDB**: NoSQL document database
- **CockroachDB**: Distributed SQL database

**Rationale:**

| Criteria | PostgreSQL | MySQL | MongoDB |
|----------|------------|-------|---------|
| **ACID Compliance** | Full | Full | Limited (4.0+) |
| **JSON Support** | Native (jsonb) | Basic | Native |
| **Full-Text Search** | Built-in | Limited | Text indexes |
| **Geospatial** | PostGIS extension | Basic | 2dsphere |
| **Transactions** | Advanced (savepoints, advisory locks) | Good | Limited |
| **Performance** | Excellent (complex queries) | Excellent (simple queries) | Excellent (writes) |
| **Ecosystem** | Mature | Mature | Mature |

**Key Benefits:**
- **Transactional Integrity**: Critical for payments, contracts, bids (ACID)
- **Advanced Features**:
  - **JSONB**: Flexible schema for metadata, settings
  - **CTEs & Window Functions**: Complex reporting queries
  - **Advisory Locks**: Distributed locking for jobs
  - **Full-Text Search**: Search shipments, companies
  - **Partial Indexes**: Optimize queries (e.g., `WHERE status = 'pending'`)
- **Extensions**: PostGIS (geolocation), pg_trgm (fuzzy search)
- **Replication**: Streaming replication for read scaling
- **Managed Services**: AWS RDS, Azure Database, Google Cloud SQL

**Example: JSONB for Flexible Metadata**
```sql
CREATE TABLE shipments (
  id UUID PRIMARY KEY,
  origin VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  metadata JSONB, -- Flexible: { "fragile": true, "insurance": 50000 }
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Query: Find shipments with insurance > $10k
SELECT * FROM shipments
WHERE (metadata->>'insurance')::int > 10000;
```

**Trade-offs:**
- ✅ Best choice for transactional workloads
- ✅ JSON support for semi-structured data
- ⚠️ Slightly more complex to manage than MySQL (acceptable with RDS)
- ⚠️ Write performance can be lower than NoSQL (acceptable for MVP)

---

### 3. Cache & Session Store: **Redis 7+**

**Chosen:** Redis (In-memory data structure store)

**Alternatives Considered:**
- **Memcached**: Simple key-value cache
- **In-Memory (Node.js Map)**: No external dependency
- **DynamoDB**: Managed NoSQL for sessions

**Rationale:**

| Criteria | Redis | Memcached | In-Memory |
|----------|-------|-----------|-----------|
| **Data Structures** | Rich (lists, sets, sorted sets, hashes) | Key-value only | Key-value only |
| **Persistence** | Optional (RDB, AOF) | No | No |
| **Pub/Sub** | Built-in | No | No |
| **Transactions** | Yes (MULTI/EXEC) | No | No |
| **TTL** | Per-key | Per-key | Manual |
| **Clustering** | Redis Cluster | Consistent hashing | N/A |

**Key Benefits:**
- **Versatile**: Cache, session store, job queues (BullMQ), pub/sub
- **Performance**: <1ms latency for reads/writes
- **Data Structures**: Lists for queues, sorted sets for leaderboards, hashes for sessions
- **Expiration**: Automatic TTL for sessions, cache entries
- **Atomic Operations**: INCR, DECR for counters (rate limiting)
- **Managed Services**: AWS ElastiCache, Azure Cache for Redis

**Use Cases in Logistic:**
1. **Session Storage**: User sessions (JWT refresh tokens)
2. **Cache**: Frequently accessed data (user profiles, company info)
3. **Rate Limiting**: Track requests per IP/user
4. **Job Queues**: BullMQ backend (see ADR-0003)
5. **Pub/Sub**: Real-time notifications (future)

**Example: Session Storage**
```typescript
// Store JWT refresh token with 7-day TTL
await redis.setex(`session:${userId}`, 7 * 24 * 60 * 60, refreshToken);

// Retrieve session
const token = await redis.get(`session:${userId}`);

// Invalidate session (logout)
await redis.del(`session:${userId}`);
```

**Trade-offs:**
- ✅ Single tool for multiple use cases (cache, jobs, sessions)
- ✅ Excellent performance and simplicity
- ⚠️ Persistence is optional (not a primary data store)
- ⚠️ Memory-bound (cost increases with data size)

---

### 4. Object Storage: **AWS S3 / MinIO**

**Chosen:** AWS S3 (production), MinIO (local development)

**Alternatives Considered:**
- **Azure Blob Storage**: Microsoft's object storage
- **Google Cloud Storage**: Google's object storage
- **DigitalOcean Spaces**: S3-compatible object storage
- **Local Filesystem**: Store files on disk

**Rationale:**

| Criteria | S3 | Blob Storage | Local FS |
|----------|----|--------------| ---------|
| **Durability** | 99.999999999% | 99.999999999% | Single point of failure |
| **Scalability** | Unlimited | Unlimited | Limited by disk |
| **Cost** | $0.023/GB/month | $0.018/GB/month | Server storage cost |
| **CDN Integration** | CloudFront | Azure CDN | None |
| **API** | S3 API (standard) | Blob API | Filesystem API |

**Key Benefits:**
- **S3-Compatible API**: Standard interface (MinIO, DigitalOcean, Backblaze B2)
- **Durability**: 11 nines durability (never lose data)
- **Scalability**: Store unlimited documents
- **Security**: IAM policies, encryption at rest (AES-256), encryption in transit (TLS)
- **Versioning**: Recover deleted files
- **Lifecycle Policies**: Auto-expire old files (e.g., temp uploads after 7 days)
- **Local Development**: MinIO provides S3-compatible local storage

**Use Cases in Logistic:**
- **Shipment Documents**: Bills of lading, invoices, customs forms
- **Contract PDFs**: Signed contracts, terms & conditions
- **Dispute Evidence**: Photos, videos, documents
- **Company Verification**: Business licenses, insurance certificates

**Example: Upload Document**
```typescript
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const s3Client = new S3Client({ region: 'us-east-1' });

async uploadDocument(file: Buffer, key: string): Promise<string> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: 'logistic-documents',
      Key: `contracts/${key}`,
      Body: file,
      ContentType: 'application/pdf',
      ServerSideEncryption: 'AES256',
    })
  );
  
  return `https://logistic-documents.s3.amazonaws.com/contracts/${key}`;
}
```

**Trade-offs:**
- ✅ Industry standard (S3 API compatible with many providers)
- ✅ MinIO for local development (identical API)
- ⚠️ Egress costs (data transfer out of S3)
- ⚠️ Eventual consistency for listing (acceptable)

---

### 5. ORM: **TypeORM**

**Chosen:** TypeORM (Object-Relational Mapping for TypeScript)

**Alternatives Considered:**
- **Prisma**: Modern TypeScript ORM
- **Sequelize**: Mature Node.js ORM
- **Knex.js**: Query builder (not full ORM)

**Rationale:**

| Criteria | TypeORM | Prisma | Sequelize |
|----------|---------|--------|-----------|
| **TypeScript Support** | Native | Native | Add-on |
| **Decorators** | Yes (@Entity, @Column) | No (schema file) | No |
| **Migrations** | Built-in | Prisma Migrate | Built-in |
| **Query Builder** | Yes | Limited | Yes |
| **NestJS Integration** | First-class | Community | Community |
| **Active Record vs Data Mapper** | Both | Data Mapper | Active Record |

**Key Benefits:**
- **NestJS Integration**: `@nestjs/typeorm` package, automatic DI
- **Decorator-Based**: Define entities with TypeScript decorators
- **Migrations**: Auto-generate migrations from entity changes
- **Query Builder**: Type-safe query builder for complex queries
- **Transactions**: Easy transaction management
- **Repository Pattern**: Clean separation of concerns

**Example: Entity Definition**
```typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  origin: string;

  @Column()
  destination: string;

  @Column('decimal', { precision: 10, scale: 2 })
  weight: number;

  @Column({ type: 'enum', enum: ShipmentStatus })
  status: ShipmentStatus;

  @ManyToOne(() => Company, (company) => company.shipments)
  company: Company;

  @CreateDateColumn()
  createdAt: Date;
}
```

**Trade-offs:**
- ✅ Tight NestJS integration
- ✅ Mature ecosystem, battle-tested
- ⚠️ Less type-safe than Prisma (runtime checks vs compile-time)
- ⚠️ Migration generation can be unpredictable (review before applying)

---

## Summary

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Framework** | NestJS 10.x | TypeScript-first, DI, module system, rich ecosystem |
| **Database** | PostgreSQL 14+ | ACID transactions, JSONB, advanced features |
| **Cache/Jobs** | Redis 7+ | Versatile (cache, sessions, queues), high performance |
| **Storage** | AWS S3 / MinIO | Durable, scalable, S3-compatible API |
| **ORM** | TypeORM | NestJS integration, decorators, migrations |

## Consequences

### Positive Consequences ✅

1. **Type Safety**: End-to-end TypeScript reduces runtime errors
2. **Developer Experience**: NestJS CLI, Swagger, hot reload improve productivity
3. **Transactional Integrity**: PostgreSQL ensures data consistency for critical workflows
4. **Performance**: Redis caching reduces database load, <100ms p95 latency
5. **Scalability**: All components have horizontal scaling paths (Postgres read replicas, Redis Cluster, S3)
6. **Ecosystem**: Mature tooling, extensive community support, managed services available

### Negative Consequences ⚠️

1. **Learning Curve**: NestJS is more opinionated than Express (mitigated by documentation)
2. **Operational Complexity**: 4 infrastructure components (app, DB, Redis, S3) vs serverless simplicity (acceptable)
3. **Cost**: Managed services (RDS, ElastiCache, S3) cost more than serverless at low traffic (acceptable for predictability)

### Monitoring & Observability

All components integrate with standard monitoring tools:
- **Application**: Pino structured logging, custom Prometheus metrics
- **PostgreSQL**: pg_stat_statements, RDS Performance Insights
- **Redis**: INFO command, CloudWatch metrics
- **S3**: S3 request metrics, CloudWatch

## Migration Considerations

### Future Technology Changes

If load increases beyond 50,000 req/min:
1. **Database**: Add read replicas, partition tables, consider Citus (distributed Postgres)
2. **Cache**: Redis Cluster for horizontal scaling
3. **Storage**: CloudFront CDN for frequent downloads
4. **Framework**: NestJS supports clustering (`nest start --cluster`)

### Technology Lock-in

- **Low Lock-in**: All technologies are open-source with multiple managed providers
- **Migration Paths**:
  - NestJS → Express/Fastify (manual refactor, but logic portable)
  - PostgreSQL → MySQL/CockroachDB (schema migration)
  - TypeORM → Prisma (entity → schema conversion)
  - S3 → Azure/GCP (S3-compatible API reduces friction)

## References

- [NestJS Documentation](https://docs.nestjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [TypeORM Documentation](https://typeorm.io/)
- [NestJS Best Practices](https://github.com/nestjs/nest/tree/master/sample)

---

**Review Schedule:** Quarterly  
**Next Review:** January 2026  
**Supersedes:** None  
**Superseded By:** None
