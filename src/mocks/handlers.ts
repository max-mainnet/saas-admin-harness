import { delay, http, HttpResponse } from 'msw';
import {
  GoogleLoginInputSchema,
  LoginInputSchema,
  RegisterInputSchema,
  SendCodeInputSchema,
  UpdateProfileInputSchema,
} from '@/contracts/auth';
import {
  BulkMemberInputSchema,
  CreateMemberInputSchema,
  UpdateMemberInputSchema,
  type Member,
} from '@/contracts/member';
import {
  BulkWorkspaceInputSchema,
  CreateWorkspaceInputSchema,
  UpdateWorkspaceInputSchema,
  type Workspace,
} from '@/contracts/workspace';
import { mockDb } from './db';

async function applyMockControls() {
  const { latencyMs, forceError } = mockDb.getControls();
  if (latencyMs > 0) {
    await delay(latencyMs);
  }
  if (forceError) {
    return HttpResponse.json(
      {
        code: 'SIMULATED_SERVER_ERROR',
        message: 'Simulated 500 error enabled via Mock Controls.',
      },
      { status: 500 },
    );
  }
  return null;
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    meta: {
      page: safePage,
      pageSize,
      total,
      totalPages,
    },
  };
}

function nextId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function withLiveMemberCount(workspace: Workspace): Workspace {
  const memberCount = mockDb
    .getMembers()
    .filter((m) => m.workspaceId === workspace.id).length;
  return { ...workspace, memberCount };
}

export const handlers = [
  // ===================== AUTH =====================
  http.post('/api/v1/auth/login', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = LoginInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid credentials',
        },
        { status: 400 },
      );
    }

    const displayName =
      parsed.data.email.split('@')[0]?.replace(/[._-]+/g, ' ') || 'Admin User';
    const formattedName = displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    return HttpResponse.json({
      token: `mock_jwt_${Date.now().toString(36)}`,
      user: {
        id: 'usr_admin_01',
        name: formattedName,
        email: parsed.data.email,
        role: 'super_admin' as const,
        title: 'Platform Operations Lead',
        timezone: 'Asia/Shanghai',
        bio: 'Managing multi-tenant SaaS workspaces and customer access.',
        provider: 'email' as const,
      },
    });
  }),

  http.post('/api/v1/auth/google', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = GoogleLoginInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid Google profile',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json({
      token: `mock_google_jwt_${Date.now().toString(36)}`,
      user: {
        id: `usr_google_${parsed.data.googleSub.slice(-8)}`,
        name: parsed.data.name,
        email: parsed.data.email,
        role: 'super_admin' as const,
        avatarUrl: parsed.data.avatarUrl,
        title: 'SaaS Administrator',
        timezone: 'Asia/Shanghai',
        bio: 'Signed in via Google Identity Services.',
        provider: 'google' as const,
      },
    });
  }),

  http.patch('/api/v1/auth/profile', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = (await request.json()) as Record<string, unknown>;
    const parsed = UpdateProfileInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid profile payload',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json({
      id: typeof raw.id === 'string' ? raw.id : 'usr_admin_01',
      email: typeof raw.email === 'string' ? raw.email : 'admin@tenantops.io',
      role:
        raw.role === 'super_admin' || raw.role === 'admin' || raw.role === 'member'
          ? raw.role
          : ('super_admin' as const),
      avatarUrl: typeof raw.avatarUrl === 'string' ? raw.avatarUrl : undefined,
      provider:
        raw.provider === 'google' || raw.provider === 'email'
          ? raw.provider
          : ('email' as const),
      ...parsed.data,
    });
  }),

  http.post('/api/v1/auth/send-code', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = SendCodeInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid email address',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json({
      email: parsed.data.email,
      sent: true as const,
      demoCode: '123456',
    });
  }),

  http.post('/api/v1/auth/register', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = RegisterInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid registration data',
        },
        { status: 400 },
      );
    }

    if (parsed.data.code !== '123456') {
      return HttpResponse.json(
        {
          code: 'INVALID_CODE',
          message: 'Verification code is invalid (demo code: 123456).',
        },
        { status: 400 },
      );
    }

    return HttpResponse.json(
      {
        token: `mock_jwt_${Date.now().toString(36)}`,
        user: {
          id: nextId('usr'),
          name: parsed.data.name,
          email: parsed.data.email,
          role: 'admin' as const,
        },
      },
      { status: 201 },
    );
  }),

  // ===================== WORKSPACES =====================
  http.get('/api/v1/workspaces', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1') || 1;
    const pageSize = Number(url.searchParams.get('pageSize') ?? '8') || 8;
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const plan = url.searchParams.get('plan') ?? '';
    const status = url.searchParams.get('status') ?? '';
    const sortBy = url.searchParams.get('sortBy') ?? 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 1 : -1;

    let rows = mockDb.getWorkspaces().map(withLiveMemberCount);

    if (search) {
      rows = rows.filter(
        (w) =>
          w.name.toLowerCase().includes(search) ||
          w.slug.toLowerCase().includes(search) ||
          w.ownerEmail.toLowerCase().includes(search),
      );
    }
    if (plan) {
      rows = rows.filter((w) => w.plan === plan);
    }
    if (status) {
      rows = rows.filter((w) => w.status === status);
    }

    rows.sort((a, b) => {
      if (sortBy === 'seatLimit') {
        return (a.seatLimit - b.seatLimit) * sortOrder;
      }
      const key =
        sortBy === 'name' || sortBy === 'plan' || sortBy === 'createdAt'
          ? sortBy
          : 'createdAt';
      return a[key].localeCompare(b[key]) * sortOrder;
    });

    return HttpResponse.json(paginate(rows, page, pageSize));
  }),

  http.post('/api/v1/workspaces', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = CreateWorkspaceInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid workspace payload',
        },
        { status: 400 },
      );
    }

    const existing = mockDb.getWorkspaces();
    if (existing.some((w) => w.slug === parsed.data.slug)) {
      return HttpResponse.json(
        {
          code: 'CONFLICT',
          message: `Slug "${parsed.data.slug}" is already in use.`,
        },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    const created: Workspace = {
      id: nextId('ws'),
      ...parsed.data,
      memberCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    mockDb.setWorkspaces([created, ...existing]);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch('/api/v1/workspaces/:id', async ({ params, request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const id = String(params.id);
    const raw = await request.json();
    const parsed = UpdateWorkspaceInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid update payload',
        },
        { status: 400 },
      );
    }

    const existing = mockDb.getWorkspaces();
    const idx = existing.findIndex((w) => w.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Workspace not found.' },
        { status: 404 },
      );
    }

    const current = existing[idx]!;
    if (
      parsed.data.slug &&
      existing.some((w) => w.id !== id && w.slug === parsed.data.slug)
    ) {
      return HttpResponse.json(
        {
          code: 'CONFLICT',
          message: `Slug "${parsed.data.slug}" is already in use.`,
        },
        { status: 409 },
      );
    }

    const updated: Workspace = {
      ...current,
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };

    const nextWorkspaces = [...existing];
    nextWorkspaces[idx] = updated;
    mockDb.setWorkspaces(nextWorkspaces);

    // Keep denormalized workspaceName in members in sync
    if (parsed.data.name && parsed.data.name !== current.name) {
      const updatedMembers = mockDb
        .getMembers()
        .map((m) =>
          m.workspaceId === id ? { ...m, workspaceName: updated.name } : m,
        );
      mockDb.setMembers(updatedMembers);
    }

    return HttpResponse.json(withLiveMemberCount(updated));
  }),

  http.delete('/api/v1/workspaces/:id', async ({ params }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const id = String(params.id);
    const existing = mockDb.getWorkspaces();
    if (!existing.some((w) => w.id === id)) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Workspace not found.' },
        { status: 404 },
      );
    }

    mockDb.setWorkspaces(existing.filter((w) => w.id !== id));
    mockDb.setMembers(mockDb.getMembers().filter((m) => m.workspaceId !== id));
    return HttpResponse.json({ id, deleted: true as const });
  }),

  http.post('/api/v1/workspaces/bulk', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = BulkWorkspaceInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid bulk payload',
        },
        { status: 400 },
      );
    }

    const idSet = new Set(parsed.data.ids);
    const existing = mockDb.getWorkspaces();
    const matched = existing.filter((w) => idSet.has(w.id));

    if (parsed.data.action === 'delete') {
      mockDb.setWorkspaces(existing.filter((w) => !idSet.has(w.id)));
      mockDb.setMembers(
        mockDb.getMembers().filter((m) => !idSet.has(m.workspaceId)),
      );
    } else {
      const nextStatus =
        parsed.data.action === 'activate' ? 'active' : 'suspended';
      const now = new Date().toISOString();
      mockDb.setWorkspaces(
        existing.map((w) =>
          idSet.has(w.id) ? { ...w, status: nextStatus, updatedAt: now } : w,
        ),
      );
    }

    return HttpResponse.json({ affectedCount: matched.length });
  }),

  // ===================== MEMBERS =====================
  http.get('/api/v1/members', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1') || 1;
    const pageSize = Number(url.searchParams.get('pageSize') ?? '8') || 8;
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const workspaceId = url.searchParams.get('workspaceId') ?? '';
    const role = url.searchParams.get('role') ?? '';
    const status = url.searchParams.get('status') ?? '';
    const sortBy = url.searchParams.get('sortBy') ?? 'createdAt';
    const sortOrder = url.searchParams.get('sortOrder') === 'asc' ? 1 : -1;

    let rows = [...mockDb.getMembers()];

    if (search) {
      rows = rows.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.email.toLowerCase().includes(search) ||
          m.workspaceName.toLowerCase().includes(search),
      );
    }
    if (workspaceId) {
      rows = rows.filter((m) => m.workspaceId === workspaceId);
    }
    if (role) {
      rows = rows.filter((m) => m.role === role);
    }
    if (status) {
      rows = rows.filter((m) => m.status === status);
    }

    rows.sort((a, b) => {
      const key =
        sortBy === 'name' || sortBy === 'role' || sortBy === 'createdAt'
          ? sortBy
          : 'createdAt';
      return a[key].localeCompare(b[key]) * sortOrder;
    });

    return HttpResponse.json(paginate(rows, page, pageSize));
  }),

  http.post('/api/v1/members', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = CreateMemberInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid member payload',
        },
        { status: 400 },
      );
    }

    const workspace = mockDb
      .getWorkspaces()
      .find((w) => w.id === parsed.data.workspaceId);
    if (!workspace) {
      return HttpResponse.json(
        { code: 'INVALID_WORKSPACE', message: 'Selected workspace does not exist.' },
        { status: 400 },
      );
    }

    const existing = mockDb.getMembers();
    if (
      existing.some(
        (m) =>
          m.email.toLowerCase() === parsed.data.email.toLowerCase() &&
          m.workspaceId === parsed.data.workspaceId,
      )
    ) {
      return HttpResponse.json(
        {
          code: 'CONFLICT',
          message: `${parsed.data.email} is already a member of ${workspace.name}.`,
        },
        { status: 409 },
      );
    }

    const now = new Date().toISOString();
    const created: Member = {
      id: nextId('mem'),
      ...parsed.data,
      workspaceName: workspace.name,
      lastActiveAt: now,
      createdAt: now,
    };

    mockDb.setMembers([created, ...existing]);
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch('/api/v1/members/:id', async ({ params, request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const id = String(params.id);
    const raw = await request.json();
    const parsed = UpdateMemberInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid update payload',
        },
        { status: 400 },
      );
    }

    const existing = mockDb.getMembers();
    const idx = existing.findIndex((m) => m.id === id);
    if (idx === -1) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Member not found.' },
        { status: 404 },
      );
    }

    const current = existing[idx]!;
    let workspaceName = current.workspaceName;
    if (parsed.data.workspaceId && parsed.data.workspaceId !== current.workspaceId) {
      const targetWs = mockDb
        .getWorkspaces()
        .find((w) => w.id === parsed.data.workspaceId);
      if (!targetWs) {
        return HttpResponse.json(
          { code: 'INVALID_WORKSPACE', message: 'Selected workspace does not exist.' },
          { status: 400 },
        );
      }
      workspaceName = targetWs.name;
    }

    const updated: Member = {
      ...current,
      ...parsed.data,
      workspaceName,
    };

    const nextMembers = [...existing];
    nextMembers[idx] = updated;
    mockDb.setMembers(nextMembers);

    return HttpResponse.json(updated);
  }),

  http.delete('/api/v1/members/:id', async ({ params }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const id = String(params.id);
    const existing = mockDb.getMembers();
    if (!existing.some((m) => m.id === id)) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: 'Member not found.' },
        { status: 404 },
      );
    }

    mockDb.setMembers(existing.filter((m) => m.id !== id));
    return HttpResponse.json({ id, deleted: true as const });
  }),

  http.post('/api/v1/members/bulk', async ({ request }) => {
    const controlErr = await applyMockControls();
    if (controlErr) return controlErr;

    const raw = await request.json();
    const parsed = BulkMemberInputSchema.safeParse(raw);
    if (!parsed.success) {
      return HttpResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Invalid bulk payload',
        },
        { status: 400 },
      );
    }

    const idSet = new Set(parsed.data.ids);
    const existing = mockDb.getMembers();
    const matched = existing.filter((m) => idSet.has(m.id));

    if (parsed.data.action === 'delete') {
      mockDb.setMembers(existing.filter((m) => !idSet.has(m.id)));
    } else {
      const nextStatus =
        parsed.data.action === 'activate' ? 'active' : 'disabled';
      mockDb.setMembers(
        existing.map((m) =>
          idSet.has(m.id) ? { ...m, status: nextStatus } : m,
        ),
      );
    }

    return HttpResponse.json({ affectedCount: matched.length });
  }),
];
