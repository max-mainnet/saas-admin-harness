# API Contract & Backend Collaboration Guide

Frontend and backend collaborate **contract-first** using the Zod schemas in `src/contracts/`.

## Response & Error Envelopes

### Paginated List (`GET /api/v1/<resource>`)
```json
{
  "items": [],
  "meta": {
    "page": 1,
    "pageSize": 8,
    "total": 10,
    "totalPages": 2
  }
}
```

### Error Response (`4xx` / `5xx`)
```json
{
  "code": "CONFLICT",
  "message": "Slug \"acme-cloud\" is already in use."
}
```

### Delete Response (`DELETE /api/v1/<resource>/:id`)
```json
{
  "id": "ws_01",
  "deleted": true
}
```

## Endpoints

### Workspaces (`src/contracts/workspace.ts`)
- `GET /api/v1/workspaces?page=1&pageSize=8&search=&plan=&status=&sortBy=createdAt&sortOrder=desc`
- `POST /api/v1/workspaces` — body: `CreateWorkspaceInputSchema` (returns `201 Workspace`)
- `PATCH /api/v1/workspaces/:id` — body: `UpdateWorkspaceInputSchema` (returns `200 Workspace`)
- `DELETE /api/v1/workspaces/:id` — returns `200 { id, deleted: true }`

### Members (`src/contracts/member.ts`)
- `GET /api/v1/members?page=1&pageSize=8&search=&workspaceId=&role=&status=&sortBy=createdAt&sortOrder=desc`
- `POST /api/v1/members` — body: `CreateMemberInputSchema` (returns `201 Member`)
- `PATCH /api/v1/members/:id` — body: `UpdateMemberInputSchema` (returns `200 Member`)
- `DELETE /api/v1/members/:id` — returns `200 { id, deleted: true }`

## Switching from Mock to Real Backend

1. Copy `.env.example` to `.env.local`:
   ```bash
   VITE_USE_MOCK=false
   VITE_API_BASE_URL=https://api.your-backend.com/api/v1
   ```
2. Restart `pnpm dev`. MSW will not start, and `src/api/client.ts` will send real HTTP requests.
3. Because `apiRequest()` validates every response against its Zod schema at runtime, any backend schema drift throws an explicit `CONTRACT_VIOLATION` error immediately during integration.
