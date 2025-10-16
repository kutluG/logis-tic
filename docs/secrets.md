# Secrets Management Strategy

**Document Version:** 1.0.0  
**Last Updated:** 2025-10-05  
**Status:** ✅ Production Ready

## Overview

This document outlines the secrets management strategy for the Logistic platform across different environments. It covers the classification of secrets, storage mechanisms, rotation policies, and access controls.

## Table of Contents

- [Secrets Classification](#secrets-classification)
- [Environment-Specific Strategy](#environment-specific-strategy)
- [Secret Keys Inventory](#secret-keys-inventory)
- [Rotation Policies](#rotation-policies)
- [Access Control](#access-control)
- [Emergency Procedures](#emergency-procedures)
- [Compliance & Audit](#compliance--audit)

---

## Secrets Classification

### Critical Secrets (Tier 1)

**Impact if compromised:** Complete system compromise, data breach, unauthorized access

- `JWT_SECRET` - Token signing key
- `DATABASE_PASSWORD` - Database credentials
- `S3_SECRET_KEY` - Object storage credentials
- `REDIS_PASSWORD` - Cache/session store credentials

**Requirements:**
- ✅ Must be at least 32 characters
- ✅ Must use cryptographically secure random generation
- ✅ Must be rotated every 90 days
- ✅ Must never be committed to version control
- ✅ Must be stored in secrets management service (production)
- ✅ Must have audit logging enabled

### Sensitive Secrets (Tier 2)

**Impact if compromised:** Service disruption, limited data access

- `S3_ACCESS_KEY` - Object storage access key
- `DATABASE_USER` - Database username
- API keys for third-party services

**Requirements:**
- ✅ Must be at least 16 characters
- ✅ Should be rotated every 180 days
- ✅ Should have restricted IAM policies
- ✅ Should have audit logging enabled

### Configuration Secrets (Tier 3)

**Impact if compromised:** Information disclosure, configuration exposure

- `CORS_ORIGINS` - Allowed frontend origins
- `RATE_LIMIT_*` - Rate limiting configuration

**Requirements:**
- ✅ Can be stored in configuration files (non-sensitive values)
- ✅ Should be documented and reviewed regularly

---

## Environment-Specific Strategy

### Development Environment

**Goal:** Easy local development with secure defaults

**Strategy:** `.env` files with safe default values

```bash
# Location: .env (gitignored)
# Source: .env.example (version controlled template)
```

**Secrets Management:**
- ✅ Use `.env` file for local development
- ✅ Use safe default values (e.g., `postgres` for local DB)
- ✅ Never commit `.env` to version control
- ✅ Keep `.env.example` updated with all required variables
- ✅ Use Docker Compose for local services (PostgreSQL, Redis, MinIO)

**Tools:**
- [dotenv](https://github.com/motdotla/dotenv) - Environment variable loading
- [Docker Compose](https://docs.docker.com/compose/) - Local services
- [@nestjs/config](https://docs.nestjs.com/techniques/configuration) - Configuration module

**Setup Steps:**
```bash
# 1. Copy example file
cp .env.example .env

# 2. Start local services
docker compose up -d

# 3. Generate secure JWT secret (optional for dev)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Update .env with generated secret (optional)
# Edit .env and replace JWT_SECRET value
```

### Staging Environment

**Goal:** Production-like environment with secure secrets

**Strategy:** **HashiCorp Vault** or **AWS Secrets Manager**

```bash
# Secrets stored in: Vault/Secrets Manager
# Application retrieves secrets at runtime
# No secrets in environment variables or config files
```

**Secrets Management:**
- ✅ Use HashiCorp Vault or cloud-native secrets service
- ✅ Mount secrets as environment variables or files
- ✅ Enable audit logging
- ✅ Use service accounts with least-privilege access
- ✅ Rotate secrets every 90 days

**Recommended Tools:**
- [HashiCorp Vault](https://www.vaultproject.io/) - Self-hosted secrets management
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/) - AWS-managed secrets
- [Azure Key Vault](https://azure.microsoft.com/en-us/services/key-vault/) - Azure-managed secrets
- [Google Secret Manager](https://cloud.google.com/secret-manager) - GCP-managed secrets

**Integration Example (HashiCorp Vault):**

```typescript
// apps/backend/src/common/config/vault.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as Vault from 'node-vault';

@Injectable()
export class VaultService implements OnModuleInit {
  private vault: any;

  async onModuleInit() {
    // Initialize Vault client
    this.vault = Vault({
      endpoint: process.env.VAULT_ADDR,
      token: process.env.VAULT_TOKEN,
    });

    // Fetch secrets and inject into process.env
    const secrets = await this.vault.read('secret/data/logistic/staging');
    
    process.env.JWT_SECRET = secrets.data.data.JWT_SECRET;
    process.env.DATABASE_PASSWORD = secrets.data.data.DATABASE_PASSWORD;
    process.env.S3_SECRET_KEY = secrets.data.data.S3_SECRET_KEY;
  }
}
```

**Kubernetes Example (Secrets Mount):**

```yaml
# kubernetes/staging/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: logistic-backend
spec:
  template:
    spec:
      containers:
      - name: backend
        image: logistic-backend:latest
        env:
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: logistic-secrets
              key: jwt-secret
        - name: DATABASE_PASSWORD
          valueFrom:
            secretKeyRef:
              name: logistic-secrets
              key: database-password
```

### Production Environment

**Goal:** Maximum security with automated rotation and audit

**Strategy:** **Enterprise Secrets Management (Vault/KMS) + IAM Policies**

```bash
# Secrets stored in: Vault + KMS encryption
# Application uses IAM roles for authentication
# Secrets never leave the secrets service
# All access logged and monitored
```

**Secrets Management:**
- ✅ Use enterprise-grade secrets management (Vault, AWS KMS, Azure Key Vault)
- ✅ Enable automatic rotation (90 days for critical, 180 days for sensitive)
- ✅ Use IAM roles for authentication (no static credentials)
- ✅ Enable comprehensive audit logging
- ✅ Monitor for unauthorized access attempts
- ✅ Implement break-glass procedures for emergencies
- ✅ Use separate secrets for each service (microservices)
- ✅ Encrypt secrets at rest using KMS
- ✅ Use mTLS for secrets retrieval

**Recommended Architecture:**

```
┌─────────────────────────────────────────────────────────┐
│                   Production Infrastructure              │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┐         ┌──────────────┐             │
│  │   Backend    │         │   Vault /    │             │
│  │  Application │ ◄─────► │  AWS KMS     │             │
│  │              │  IAM    │              │             │
│  │  (ECS/K8s)   │  Role   │  Encrypted   │             │
│  └──────────────┘         │  Secrets     │             │
│                           └──────────────┘             │
│                                  │                      │
│                           ┌──────▼──────┐              │
│                           │   Audit     │              │
│                           │   Logs      │              │
│                           │ CloudWatch/ │              │
│                           │ Splunk/ELK  │              │
│                           └─────────────┘              │
└─────────────────────────────────────────────────────────┘
```

**AWS Example (Secrets Manager + IAM):**

```typescript
// apps/backend/src/common/config/aws-secrets.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { SecretsManager } from '@aws-sdk/client-secrets-manager';

@Injectable()
export class AwsSecretsService implements OnModuleInit {
  private client: SecretsManager;

  async onModuleInit() {
    // Uses IAM role automatically (no credentials needed)
    this.client = new SecretsManager({
      region: process.env.AWS_REGION,
    });

    // Fetch secrets
    const secrets = await this.client.getSecretValue({
      SecretId: 'logistic/production',
    });

    const parsed = JSON.parse(secrets.SecretString!);
    
    process.env.JWT_SECRET = parsed.JWT_SECRET;
    process.env.DATABASE_PASSWORD = parsed.DATABASE_PASSWORD;
    process.env.S3_SECRET_KEY = parsed.S3_SECRET_KEY;
  }
}
```

---

## Secret Keys Inventory

### Complete List of Secrets

| Secret Key | Type | Required | Min Length | Rotation Period | Tier |
|-----------|------|----------|------------|-----------------|------|
| `JWT_SECRET` | Cryptographic Key | ✅ Yes | 32 chars | 90 days | 1 |
| `JWT_EXPIRES_IN` | Duration | No | - | - | 3 |
| `REFRESH_TOKEN_EXPIRES_IN` | Duration | No | - | - | 3 |
| `BCRYPT_ROUNDS` | Number | No | - | - | 3 |
| `DATABASE_URL` | Connection String | Optional | - | N/A | 1 |
| `DATABASE_HOST` | Hostname | Yes | - | N/A | 3 |
| `DATABASE_PORT` | Port | Yes | - | N/A | 3 |
| `DATABASE_USER` | Username | Yes | - | 180 days | 2 |
| `DATABASE_PASSWORD` | Password | ✅ Yes | 16 chars | 90 days | 1 |
| `DATABASE_SSL` | Boolean | No | - | N/A | 3 |
| `DATABASE_SSL_REJECT_UNAUTHORIZED` | Boolean | No | - | N/A | 3 |
| `DATABASE_POOL_SIZE` | Number | No | - | N/A | 3 |
| `REDIS_URL` | Connection String | Yes | - | N/A | 2 |
| `REDIS_PASSWORD` | Password | Optional | 16 chars | 90 days | 1 |
| `REDIS_TLS` | Boolean | No | - | N/A | 3 |
| `S3_ENDPOINT` | URL | Optional | - | N/A | 3 |
| `S3_REGION` | Region Code | Yes | - | N/A | 3 |
| `S3_ACCESS_KEY` | Access Key | Optional | 20 chars | 180 days | 2 |
| `S3_SECRET_KEY` | Secret Key | Optional | 40 chars | 90 days | 1 |
| `S3_BUCKET` | Bucket Name | Yes | - | N/A | 3 |
| `S3_FORCE_PATH_STYLE` | Boolean | No | - | N/A | 3 |
| `CORS_ORIGINS` | CSV List | Yes | - | As needed | 3 |
| `RATE_LIMIT_TTL` | Number (ms) | No | - | N/A | 3 |
| `RATE_LIMIT_MAX` | Number | No | - | N/A | 3 |

### Secret Generation Commands

```bash
# Generate strong JWT secret (32 bytes = 64 hex chars)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Generate strong JWT secret (base64)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Generate database password (24 chars, mixed)
node -e "console.log(require('crypto').randomBytes(24).toString('base64').slice(0,24))"

# Generate S3 secret key (40 chars)
node -e "console.log(require('crypto').randomBytes(30).toString('base64').slice(0,40))"

# Using OpenSSL
openssl rand -hex 32  # JWT secret
openssl rand -base64 32  # Database password
```

---

## Rotation Policies

### Automatic Rotation (Recommended)

**Critical Secrets (Tier 1):** Every 90 days

**Process:**
1. Generate new secret using rotation service
2. Store new secret in secrets manager with version tag
3. Update application configuration (blue-green deployment)
4. Verify application health
5. Deprecate old secret (keep for 7 days)
6. Delete old secret after grace period

**Tools:**
- HashiCorp Vault - Built-in rotation
- AWS Secrets Manager - Lambda-based rotation
- Azure Key Vault - Automated rotation policies

**Example Rotation Script:**

```bash
#!/bin/bash
# rotate-jwt-secret.sh

# Generate new secret
NEW_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

# Update Vault
vault kv put secret/logistic/production JWT_SECRET="${NEW_SECRET}"

# Trigger rolling update
kubectl rollout restart deployment/logistic-backend -n production

# Monitor rollout
kubectl rollout status deployment/logistic-backend -n production

# Verify health
curl https://api.logistic.com/health
```

### Manual Rotation (Emergency)

**When to rotate manually:**
- Secret compromise detected
- Employee offboarding
- Security audit findings
- Breach notification

**Emergency Rotation Steps:**

1. **Immediate Actions (< 5 minutes)**
   ```bash
   # 1. Generate new secret
   NEW_SECRET=$(openssl rand -hex 32)
   
   # 2. Update secrets manager
   aws secretsmanager update-secret \
     --secret-id logistic/production/jwt-secret \
     --secret-string "${NEW_SECRET}"
   
   # 3. Force application restart
   kubectl rollout restart deployment/logistic-backend
   ```

2. **Verify Service Health (< 10 minutes)**
   ```bash
   # Check pods
   kubectl get pods -l app=logistic-backend
   
   # Check logs
   kubectl logs -l app=logistic-backend --tail=50
   
   # Test endpoint
   curl https://api.logistic.com/health
   ```

3. **Audit and Document (< 30 minutes)**
   ```bash
   # Query audit logs
   aws cloudtrail lookup-events \
     --lookup-attributes AttributeKey=ResourceName,AttributeValue=jwt-secret
   
   # Document incident
   # Create post-mortem report
   ```

### Rotation Schedule

| Secret | Frequency | Method | Owner | Last Rotated |
|--------|-----------|--------|-------|--------------|
| JWT_SECRET | 90 days | Automated | DevOps Team | - |
| DATABASE_PASSWORD | 90 days | Automated | DBA Team | - |
| S3_SECRET_KEY | 180 days | Manual | DevOps Team | - |
| REDIS_PASSWORD | 90 days | Automated | DevOps Team | - |

---

## Access Control

### Role-Based Access Control (RBAC)

**Principle:** Least privilege access

| Role | Access Level | Secrets |
|------|-------------|---------|
| **Developer** | Read (dev) | Development `.env` only |
| **DevOps Engineer** | Read/Write (staging) | Staging secrets |
| **SRE/Platform Team** | Read/Write (prod) | Production secrets |
| **Security Team** | Admin (all envs) | All secrets + audit logs |
| **CI/CD Service** | Read (scoped) | Deployment secrets only |

### IAM Policies (AWS Example)

**Developer Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Deny",
      "Action": "secretsmanager:*",
      "Resource": "arn:aws:secretsmanager:*:*:secret:logistic/production/*"
    }
  ]
}
```

**DevOps Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue",
        "secretsmanager:DescribeSecret"
      ],
      "Resource": "arn:aws:secretsmanager:*:*:secret:logistic/staging/*"
    }
  ]
}
```

**SRE Policy:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "secretsmanager:GetSecretValue",
        "secretsmanager:PutSecretValue",
        "secretsmanager:UpdateSecret",
        "secretsmanager:RotateSecret"
      ],
      "Resource": "arn:aws:secretsmanager:*:*:secret:logistic/production/*"
    }
  ]
}
```

### Service Accounts

**Application Service Account (Kubernetes):**
```yaml
apiVersion: v1
kind: ServiceAccount
metadata:
  name: logistic-backend-sa
  annotations:
    # AWS: Link to IAM role
    eks.amazonaws.com/role-arn: arn:aws:iam::ACCOUNT:role/logistic-backend-role
    
    # Azure: Link to managed identity
    azure.workload.identity/client-id: "CLIENT_ID"
    
    # GCP: Link to service account
    iam.gke.io/gcp-service-account: backend@PROJECT.iam.gserviceaccount.com
```

### Audit Logging

**What to log:**
- ✅ All secret access attempts (success and failure)
- ✅ Secret creation, update, deletion
- ✅ Failed authentication attempts
- ✅ Secret rotation events
- ✅ IAM policy changes

**Log Retention:**
- Development: 30 days
- Staging: 90 days
- Production: 1 year (or per compliance requirements)

**Example Audit Query (CloudWatch Logs Insights):**
```sql
fields @timestamp, userIdentity.principalId, eventName, requestParameters.secretId
| filter eventSource = "secretsmanager.amazonaws.com"
| filter eventName in ["GetSecretValue", "PutSecretValue", "DeleteSecret"]
| sort @timestamp desc
| limit 100
```

---

## Emergency Procedures

### Break-Glass Access

**Scenario:** Production outage, secrets manager unavailable

**Emergency Access Method:**
```bash
# 1. Access secure offline backup
# Location: Encrypted USB drive in secure safe
# Encryption: AES-256, password in sealed envelope

# 2. Decrypt backup
gpg --decrypt secrets-backup.gpg > /tmp/secrets.json

# 3. Extract required secret
jq -r '.JWT_SECRET' /tmp/secrets.json

# 4. Manually set environment variable
export JWT_SECRET="emergency-secret-value"

# 5. Restart application
systemctl restart logistic-backend

# 6. Document usage
echo "$(date): Break-glass access used by $(whoami)" >> /var/log/break-glass.log

# 7. Rotate secret immediately after incident
```

### Compromise Response

**Detection Signs:**
- Unusual API access patterns
- Failed authentication spikes
- Unauthorized data access
- Security alerts from monitoring

**Response Steps:**

1. **Contain (< 5 min)**
   - Rotate compromised secret immediately
   - Revoke associated tokens/sessions
   - Block suspicious IP addresses

2. **Investigate (< 30 min)**
   - Review audit logs
   - Identify scope of compromise
   - Determine attack vector

3. **Remediate (< 2 hours)**
   - Patch vulnerabilities
   - Update security policies
   - Deploy fixes

4. **Recover (< 4 hours)**
   - Verify system integrity
   - Restore normal operations
   - Monitor for re-compromise

5. **Report (< 24 hours)**
   - Document incident
   - Notify stakeholders
   - File compliance reports (if required)

---

## Compliance & Audit

### Compliance Requirements

**GDPR (EU):**
- ✅ Encrypt secrets at rest and in transit
- ✅ Implement access controls
- ✅ Maintain audit logs (1 year+)
- ✅ Document data processing

**SOC 2:**
- ✅ Access control policies
- ✅ Change management
- ✅ Monitoring and alerting
- ✅ Incident response procedures

**PCI DSS (if handling payments):**
- ✅ Strong cryptography (AES-256, RSA-2048+)
- ✅ Key rotation (every 90 days)
- ✅ Separation of duties
- ✅ Quarterly vulnerability scans

### Regular Audits

**Monthly:**
- Review access logs
- Verify active secrets
- Check for unused secrets

**Quarterly:**
- Full security audit
- Penetration testing
- Compliance review

**Annually:**
- External security audit
- Policy review and updates
- Disaster recovery testing

### Audit Checklist

- [ ] All production secrets stored in secrets manager
- [ ] No secrets in version control (scan with git-secrets)
- [ ] Audit logging enabled and monitored
- [ ] Rotation policies active and tested
- [ ] Access controls reviewed and updated
- [ ] Emergency procedures documented and tested
- [ ] Team trained on secrets management
- [ ] Compliance requirements met

---

## Best Practices

### Do's ✅

- ✅ Use secrets management service (Vault, AWS Secrets Manager)
- ✅ Rotate secrets regularly (90-180 days)
- ✅ Use strong, randomly generated secrets (min 32 chars)
- ✅ Enable audit logging
- ✅ Use IAM roles instead of static credentials
- ✅ Encrypt secrets at rest using KMS
- ✅ Use different secrets per environment
- ✅ Document all secrets and their purpose
- ✅ Test rotation procedures regularly
- ✅ Monitor for unauthorized access

### Don'ts ❌

- ❌ Never commit secrets to version control
- ❌ Never use default or example values in production
- ❌ Never share secrets via email or chat
- ❌ Never hardcode secrets in application code
- ❌ Never reuse secrets across environments
- ❌ Never use weak or predictable secrets
- ❌ Never skip audit logging
- ❌ Never grant broad access to production secrets
- ❌ Never ignore security alerts
- ❌ Never delay rotating compromised secrets

---

## Resources

### Tools & Services

- [HashiCorp Vault](https://www.vaultproject.io/) - Open-source secrets management
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/) - AWS native
- [Azure Key Vault](https://azure.microsoft.com/en-us/services/key-vault/) - Azure native
- [Google Secret Manager](https://cloud.google.com/secret-manager) - GCP native
- [git-secrets](https://github.com/awslabs/git-secrets) - Prevent committing secrets
- [trufflehog](https://github.com/trufflesecurity/trufflehog) - Scan for secrets in git history
- [detect-secrets](https://github.com/Yelp/detect-secrets) - Pre-commit hook for secrets

### Documentation

- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [NIST SP 800-57 (Key Management)](https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final)
- [CIS Controls](https://www.cisecurity.org/controls/)

---

**Document Maintainer:** DevOps/Security Team  
**Review Frequency:** Quarterly  
**Next Review:** 2026-01-05
