# Nexiis Auth Service

Authentication service for the Nexiis platform. Handles OAuth authentication flows and user session management.

## Features

- OAuth 2.0 authentication with multiple providers:
  - GitHub
  - (More providers coming soon)
- Session management
- JWT token issuance and validation
- User account linking

## Setup

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Run tests
pnpm test

# Build for production
pnpm build
```

## Environment Variables

```env
# Service Configuration
PORT=8788
NODE_ENV=development

# Database
DB_URL=libsql://your-database.turso.io
DB_AUTH_TOKEN=your-auth-token

# JWT Configuration
JWT_SECRET=your-jwt-secret
JWT_EXPIRY=24h

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:8788/auth/github/callback

# Session Configuration
SESSION_SECRET=your-session-secret
```

## Authentication Flow

### GitHub OAuth Flow

1. User initiates login:
   ```
   GET /auth/github
   ```

2. User is redirected to GitHub for authentication

3. GitHub redirects back to callback URL:
   ```
   GET /auth/github/callback
   ```

4. Service creates/updates user and account records

5. JWT token is issued and user is redirected to frontend

### Token Validation

Other services can validate tokens using the validation endpoint:

```
POST /auth/validate
Authorization: Bearer <token>
```

Response:
```json
{
  "valid": true,
  "user": {
    "id": "user_123",
    "email": "user@example.com",
    "name": "Example User"
  }
}
```

## API Endpoints

### OAuth Routes

- `GET /auth/github` - Initiate GitHub OAuth flow
- `GET /auth/github/callback` - GitHub OAuth callback
- `POST /auth/logout` - Logout user and invalidate token

### Token Management

- `POST /auth/validate` - Validate JWT token
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/revoke` - Revoke JWT token

### User Management

- `GET /auth/me` - Get current user info
- `POST /auth/link` - Link additional OAuth provider
- `POST /auth/unlink` - Unlink OAuth provider

## Development

### Adding a New OAuth Provider

1. Create provider configuration:
   ```typescript
   // src/providers/your-provider.ts
   export const yourProvider = {
     id: 'your-provider',
     name: 'Your Provider',
     config: {
       // Provider-specific config
     }
   };
   ```

2. Implement OAuth flow handlers:
   ```typescript
   // src/handlers/your-provider.ts
   export async function handleYourProviderAuth(c: Context) {
     // Implementation
   }
   ```

3. Register routes:
   ```typescript
   // src/routes/auth.ts
   router.get('/your-provider', handleYourProviderAuth);
   router.get('/your-provider/callback', handleYourProviderCallback);
   ```

### Database Schema

The service uses two main tables:

1. Users table:
   ```typescript
   {
     id: string;
     email: string;
     name: string;
     createdAt: Date;
   }
   ```

2. Accounts table (OAuth providers):
   ```typescript
   {
     id: string;
     userId: string;
     provider: string;
     providerAccountId: string;
     createdAt: Date;
   }
   ```

## Testing

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run with coverage
pnpm test:coverage
```

## Deployment

The auth service is designed to run on Cloudflare Workers:

```bash
# Deploy to production
pnpm deploy

# Deploy to staging
pnpm deploy:staging
```

Required environment variables must be set in the Cloudflare dashboard or via wrangler.

## Security Considerations

1. All secrets (OAuth client secrets, JWT secret) must be securely stored
2. CORS is configured for specific origins only
3. Rate limiting is applied to all endpoints
4. Token validation uses secure comparison
5. Sessions are encrypted
6. OAuth state parameter is validated to prevent CSRF