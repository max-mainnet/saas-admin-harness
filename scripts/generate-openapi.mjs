import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const outputPath = path.join(root, 'docs/openapi.json');
const checkOnly = process.argv.includes('--check');

function buildOpenApiSpec() {
  return {
    openapi: '3.1.0',
    info: {
      title: 'TenantOps SaaS Admin API',
      version: '1.0.0',
      description:
        'Contract-first REST API specification synced with src/contracts/*.ts and src/mocks/handlers.ts.',
    },
    servers: [{ url: '/api/v1', description: 'Default API v1 base path' }],
    paths: {
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Sign in with email and password',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Authenticated session',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/auth/google': {
        post: {
          tags: ['Auth'],
          summary: 'Sign in with Google Identity Services profile',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/GoogleLoginInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Authenticated session',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/auth/send-code': {
        post: {
          tags: ['Auth'],
          summary: 'Send 6-digit registration verification code',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email'],
                  properties: { email: { type: 'string', format: 'email' } },
                },
              },
            },
          },
          responses: {
            '200': { description: 'Code dispatched' },
            '400': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Complete 3-step account registration',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RegisterInput' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Account created and authenticated',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthResponse' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/auth/profile': {
        patch: {
          tags: ['Auth'],
          summary: 'Update authenticated user profile',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UpdateProfileInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Updated user profile',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/AuthUser' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/workspaces': {
        get: {
          tags: ['Workspaces'],
          summary: 'List workspaces with pagination, search, filter, and sort',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 8 } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'plan', in: 'query', schema: { type: 'string', enum: ['free', 'pro', 'enterprise'] } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'trial', 'suspended'] } },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'plan', 'seatLimit', 'createdAt'] } },
            { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
          ],
          responses: {
            '200': {
              description: 'Paginated workspaces list',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/WorkspaceListResponse' },
                },
              },
            },
          },
        },
        post: {
          tags: ['Workspaces'],
          summary: 'Create a new workspace',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateWorkspaceInput' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Workspace created',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Workspace' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
            '409': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/workspaces/{id}': {
        patch: {
          tags: ['Workspaces'],
          summary: 'Update workspace by ID',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateWorkspaceInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Workspace updated',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Workspace' },
                },
              },
            },
            '404': { $ref: '#/components/responses/ApiError' },
          },
        },
        delete: {
          tags: ['Workspaces'],
          summary: 'Delete workspace and cascade associated members',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': {
              description: 'Workspace deleted',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/DeleteResponse' },
                },
              },
            },
            '404': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/workspaces/bulk': {
        post: {
          tags: ['Workspaces'],
          summary: 'Bulk activate, suspend, or delete workspaces',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BulkWorkspaceInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Bulk operation result',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/BulkActionResponse' },
                },
              },
            },
          },
        },
      },
      '/members': {
        get: {
          tags: ['Members'],
          summary: 'List members with pagination, search, workspace/role/status filter, and sort',
          parameters: [
            { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
            { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 8 } },
            { name: 'search', in: 'query', schema: { type: 'string' } },
            { name: 'workspaceId', in: 'query', schema: { type: 'string' } },
            { name: 'role', in: 'query', schema: { type: 'string', enum: ['owner', 'admin', 'member'] } },
            { name: 'status', in: 'query', schema: { type: 'string', enum: ['active', 'invited', 'disabled'] } },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['name', 'role', 'createdAt'] } },
            { name: 'sortOrder', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'] } },
          ],
          responses: {
            '200': {
              description: 'Paginated members list',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/MemberListResponse' },
                },
              },
            },
          },
        },
        post: {
          tags: ['Members'],
          summary: 'Invite a new member to a workspace',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateMemberInput' },
              },
            },
          },
          responses: {
            '201': {
              description: 'Member invited',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Member' },
                },
              },
            },
            '400': { $ref: '#/components/responses/ApiError' },
            '409': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/members/{id}': {
        patch: {
          tags: ['Members'],
          summary: 'Update member by ID',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateMemberInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Member updated',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/Member' },
                },
              },
            },
            '404': { $ref: '#/components/responses/ApiError' },
          },
        },
        delete: {
          tags: ['Members'],
          summary: 'Remove member by ID',
          parameters: [
            { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
          ],
          responses: {
            '200': {
              description: 'Member removed',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/DeleteResponse' },
                },
              },
            },
            '404': { $ref: '#/components/responses/ApiError' },
          },
        },
      },
      '/members/bulk': {
        post: {
          tags: ['Members'],
          summary: 'Bulk activate, disable, or delete members',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BulkMemberInput' },
              },
            },
          },
          responses: {
            '200': {
              description: 'Bulk operation result',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/BulkActionResponse' },
                },
              },
            },
          },
        },
      },
    },
    components: {
      responses: {
        ApiError: {
          description: 'Standard error envelope',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code', 'message'],
                properties: {
                  code: { type: 'string' },
                  message: { type: 'string' },
                },
              },
            },
          },
        },
      },
      schemas: {
        PaginationMeta: {
          type: 'object',
          required: ['page', 'pageSize', 'total', 'totalPages'],
          properties: {
            page: { type: 'integer', minimum: 1 },
            pageSize: { type: 'integer', minimum: 1, maximum: 100 },
            total: { type: 'integer', minimum: 0 },
            totalPages: { type: 'integer', minimum: 1 },
          },
        },
        DeleteResponse: {
          type: 'object',
          required: ['id', 'deleted'],
          properties: {
            id: { type: 'string' },
            deleted: { type: 'boolean', const: true },
          },
        },
        BulkActionResponse: {
          type: 'object',
          required: ['affectedCount'],
          properties: {
            affectedCount: { type: 'integer', minimum: 0 },
          },
        },
        AuthUser: {
          type: 'object',
          required: ['id', 'name', 'email', 'role'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['super_admin', 'admin', 'member'] },
            avatarUrl: { type: 'string', format: 'uri' },
            title: { type: 'string' },
            timezone: { type: 'string' },
            bio: { type: 'string' },
            provider: { type: 'string', enum: ['email', 'google'] },
          },
        },
        LoginInput: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 6 },
          },
        },
        GoogleLoginInput: {
          type: 'object',
          required: ['email', 'name', 'googleSub'],
          properties: {
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            avatarUrl: { type: 'string', format: 'uri' },
            googleSub: { type: 'string' },
          },
        },
        RegisterInput: {
          type: 'object',
          required: ['email', 'code', 'name', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            code: { type: 'string', minLength: 6, maxLength: 6 },
            name: { type: 'string', minLength: 2 },
            password: { type: 'string', minLength: 6 },
          },
        },
        UpdateProfileInput: {
          type: 'object',
          required: ['name', 'title', 'timezone', 'bio'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 60 },
            title: { type: 'string', maxLength: 60 },
            timezone: { type: 'string' },
            bio: { type: 'string', maxLength: 240 },
          },
        },
        AuthResponse: {
          type: 'object',
          required: ['token', 'user'],
          properties: {
            token: { type: 'string' },
            user: { $ref: '#/components/schemas/AuthUser' },
          },
        },
        Workspace: {
          type: 'object',
          required: [
            'id',
            'name',
            'slug',
            'plan',
            'status',
            'seatLimit',
            'memberCount',
            'ownerEmail',
            'createdAt',
            'updatedAt',
          ],
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            plan: { type: 'string', enum: ['free', 'pro', 'enterprise'] },
            status: { type: 'string', enum: ['active', 'trial', 'suspended'] },
            seatLimit: { type: 'integer', minimum: 1 },
            memberCount: { type: 'integer', minimum: 0 },
            ownerEmail: { type: 'string', format: 'email' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateWorkspaceInput: {
          type: 'object',
          required: ['name', 'slug', 'plan', 'status', 'seatLimit', 'ownerEmail'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 60 },
            slug: { type: 'string', pattern: '^[a-z0-9-]+$' },
            plan: { type: 'string', enum: ['free', 'pro', 'enterprise'] },
            status: { type: 'string', enum: ['active', 'trial', 'suspended'] },
            seatLimit: { type: 'integer', minimum: 1, maximum: 10000 },
            ownerEmail: { type: 'string', format: 'email' },
          },
        },
        WorkspaceListResponse: {
          type: 'object',
          required: ['items', 'meta'],
          properties: {
            items: { type: 'array', items: { $ref: '#/components/schemas/Workspace' } },
            meta: { $ref: '#/components/schemas/PaginationMeta' },
          },
        },
        BulkWorkspaceInput: {
          type: 'object',
          required: ['ids', 'action'],
          properties: {
            ids: { type: 'array', items: { type: 'string' }, minItems: 1 },
            action: { type: 'string', enum: ['activate', 'suspend', 'delete'] },
          },
        },
        Member: {
          type: 'object',
          required: [
            'id',
            'name',
            'email',
            'workspaceId',
            'workspaceName',
            'role',
            'status',
            'lastActiveAt',
            'createdAt',
          ],
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            workspaceId: { type: 'string' },
            workspaceName: { type: 'string' },
            role: { type: 'string', enum: ['owner', 'admin', 'member'] },
            status: { type: 'string', enum: ['active', 'invited', 'disabled'] },
            lastActiveAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateMemberInput: {
          type: 'object',
          required: ['name', 'email', 'workspaceId', 'role', 'status'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 60 },
            email: { type: 'string', format: 'email' },
            workspaceId: { type: 'string' },
            role: { type: 'string', enum: ['owner', 'admin', 'member'] },
            status: { type: 'string', enum: ['active', 'invited', 'disabled'] },
          },
        },
        MemberListResponse: {
          type: 'object',
          required: ['items', 'meta'],
          properties: {
            items: { type: 'array', items: { $ref: '#/components/schemas/Member' } },
            meta: { $ref: '#/components/schemas/PaginationMeta' },
          },
        },
        BulkMemberInput: {
          type: 'object',
          required: ['ids', 'action'],
          properties: {
            ids: { type: 'array', items: { type: 'string' }, minItems: 1 },
            action: { type: 'string', enum: ['activate', 'disable', 'delete'] },
          },
        },
      },
    },
  };
}

const serialized = `${JSON.stringify(buildOpenApiSpec(), null, 2)}\n`;

if (checkOnly) {
  if (!fs.existsSync(outputPath)) {
    console.error('❌ docs/openapi.json is missing. Run `pnpm run openapi:generate`.');
    process.exit(1);
  }
  const current = fs.readFileSync(outputPath, 'utf8');
  if (current !== serialized) {
    console.error('❌ docs/openapi.json is out of sync with scripts/generate-openapi.mjs. Run `pnpm run openapi:generate`.');
    process.exit(1);
  }

  // Cross-check that every MSW handler route in src/mocks/handlers.ts is documented in OpenAPI
  const handlersSrc = fs.readFileSync(
    path.join(root, 'src/mocks/handlers.ts'),
    'utf8',
  );
  const specPaths = Object.keys(buildOpenApiSpec().paths);
  const handlerRoutes = [...handlersSrc.matchAll(/http\.(get|post|patch|put|delete)\('\/api\/v1([^']+)'/g)].map(
    (m) => m[2].replace(/:([a-zA-Z0-9_]+)/g, '{$1}'),
  );
  const undocumented = [...new Set(handlerRoutes)].filter(
    (route) => !specPaths.includes(route),
  );
  if (undocumented.length > 0) {
    console.error(
      `❌ MSW routes missing from OpenAPI spec: ${undocumented.join(', ')}`,
    );
    process.exit(1);
  }

  console.log(`✅ OpenAPI contract check passed (${specPaths.length} paths in sync with MSW handlers).`);
  process.exit(0);
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, serialized, 'utf8');
console.log('✅ Generated docs/openapi.json');
