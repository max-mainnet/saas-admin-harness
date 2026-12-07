import type { Member } from '@/contracts/member';
import type { Workspace } from '@/contracts/workspace';

const STORAGE_KEY = 'tenantops_mock_db_v2';

export interface MockControls {
  latencyMs: number;
  forceError: boolean;
}

interface MockDatabaseState {
  workspaces: Workspace[];
  members: Member[];
}

const SEED_WORKSPACES: Workspace[] = [
  {
    id: 'ws_01',
    name: 'Acme Cloud',
    slug: 'acme-cloud',
    plan: 'enterprise',
    status: 'active',
    seatLimit: 250,
    memberCount: 2,
    ownerEmail: 'elena@acme.io',
    createdAt: '2026-08-12T09:15:00.000Z',
    updatedAt: '2026-11-28T14:20:00.000Z',
  },
  {
    id: 'ws_02',
    name: 'Northstar Robotics',
    slug: 'northstar-robotics',
    plan: 'pro',
    status: 'active',
    seatLimit: 50,
    memberCount: 1,
    ownerEmail: 'marcus@northstar.dev',
    createdAt: '2026-09-03T11:30:00.000Z',
    updatedAt: '2026-11-20T08:45:00.000Z',
  },
  {
    id: 'ws_03',
    name: 'Lumina Health',
    slug: 'lumina-health',
    plan: 'enterprise',
    status: 'trial',
    seatLimit: 120,
    memberCount: 2,
    ownerEmail: 'priya@luminahealth.org',
    createdAt: '2026-10-18T16:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'ws_04',
    name: 'PixelForge Studio',
    slug: 'pixelforge-studio',
    plan: 'free',
    status: 'active',
    seatLimit: 10,
    memberCount: 1,
    ownerEmail: 'leo@pixelforge.design',
    createdAt: '2026-10-25T07:40:00.000Z',
    updatedAt: '2026-11-15T19:10:00.000Z',
  },
  {
    id: 'ws_05',
    name: 'Cobalt Logistics',
    slug: 'cobalt-logistics',
    plan: 'pro',
    status: 'suspended',
    seatLimit: 40,
    memberCount: 1,
    ownerEmail: 'hannah@cobaltlog.com',
    createdAt: '2026-07-19T13:20:00.000Z',
    updatedAt: '2026-11-29T12:00:00.000Z',
  },
  {
    id: 'ws_06',
    name: 'Vanguard Analytics',
    slug: 'vanguard-analytics',
    plan: 'enterprise',
    status: 'active',
    seatLimit: 500,
    memberCount: 2,
    ownerEmail: 'david@vanguarddata.ai',
    createdAt: '2026-06-05T10:10:00.000Z',
    updatedAt: '2026-12-02T15:30:00.000Z',
  },
  {
    id: 'ws_07',
    name: 'Breeze Commerce',
    slug: 'breeze-commerce',
    plan: 'pro',
    status: 'trial',
    seatLimit: 30,
    memberCount: 1,
    ownerEmail: 'sofia@breezeshop.co',
    createdAt: '2026-11-11T09:00:00.000Z',
    updatedAt: '2026-12-03T11:20:00.000Z',
  },
  {
    id: 'ws_08',
    name: 'Kite Security',
    slug: 'kite-security',
    plan: 'pro',
    status: 'active',
    seatLimit: 75,
    memberCount: 1,
    ownerEmail: 'chen@kitesec.io',
    createdAt: '2026-11-18T14:50:00.000Z',
    updatedAt: '2026-12-04T09:15:00.000Z',
  },
  {
    id: 'ws_09',
    name: 'Orbit Education',
    slug: 'orbit-education',
    plan: 'free',
    status: 'active',
    seatLimit: 15,
    memberCount: 1,
    ownerEmail: 'amira@orbitedu.org',
    createdAt: '2026-11-22T08:05:00.000Z',
    updatedAt: '2026-12-05T17:45:00.000Z',
  },
  {
    id: 'ws_10',
    name: 'Solstice Energy',
    slug: 'solstice-energy',
    plan: 'enterprise',
    status: 'active',
    seatLimit: 300,
    memberCount: 2,
    ownerEmail: 'noah@solsticegrid.com',
    createdAt: '2026-12-01T12:00:00.000Z',
    updatedAt: '2026-12-06T08:30:00.000Z',
  },
];

const SEED_MEMBERS: Member[] = [
  {
    id: 'mem_01',
    name: 'Elena Vance',
    email: 'elena@acme.io',
    workspaceId: 'ws_01',
    workspaceName: 'Acme Cloud',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-07T07:10:00.000Z',
    createdAt: '2026-08-12T09:20:00.000Z',
  },
  {
    id: 'mem_02',
    name: 'Kenji Sato',
    email: 'kenji@acme.io',
    workspaceId: 'ws_01',
    workspaceName: 'Acme Cloud',
    role: 'admin',
    status: 'active',
    lastActiveAt: '2026-12-06T18:30:00.000Z',
    createdAt: '2026-08-15T10:00:00.000Z',
  },
  {
    id: 'mem_03',
    name: 'Marcus Reed',
    email: 'marcus@northstar.dev',
    workspaceId: 'ws_02',
    workspaceName: 'Northstar Robotics',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-07T05:45:00.000Z',
    createdAt: '2026-09-03T11:35:00.000Z',
  },
  {
    id: 'mem_04',
    name: 'Priya Nair',
    email: 'priya@luminahealth.org',
    workspaceId: 'ws_03',
    workspaceName: 'Lumina Health',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-05T14:20:00.000Z',
    createdAt: '2026-10-18T16:10:00.000Z',
  },
  {
    id: 'mem_05',
    name: 'Liam Brooks',
    email: 'liam@luminahealth.org',
    workspaceId: 'ws_03',
    workspaceName: 'Lumina Health',
    role: 'member',
    status: 'invited',
    lastActiveAt: '2026-12-01T09:00:00.000Z',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'mem_06',
    name: 'Leo Martinez',
    email: 'leo@pixelforge.design',
    workspaceId: 'ws_04',
    workspaceName: 'PixelForge Studio',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-04T20:15:00.000Z',
    createdAt: '2026-10-25T07:50:00.000Z',
  },
  {
    id: 'mem_07',
    name: 'Hannah Park',
    email: 'hannah@cobaltlog.com',
    workspaceId: 'ws_05',
    workspaceName: 'Cobalt Logistics',
    role: 'admin',
    status: 'disabled',
    lastActiveAt: '2026-11-28T11:00:00.000Z',
    createdAt: '2026-07-20T08:00:00.000Z',
  },
  {
    id: 'mem_08',
    name: 'David Kim',
    email: 'david@vanguarddata.ai',
    workspaceId: 'ws_06',
    workspaceName: 'Vanguard Analytics',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-07T06:50:00.000Z',
    createdAt: '2026-06-05T10:15:00.000Z',
  },
  {
    id: 'mem_09',
    name: 'Chloe Bennett',
    email: 'chloe@vanguarddata.ai',
    workspaceId: 'ws_06',
    workspaceName: 'Vanguard Analytics',
    role: 'member',
    status: 'active',
    lastActiveAt: '2026-12-06T22:10:00.000Z',
    createdAt: '2026-09-12T15:40:00.000Z',
  },
  {
    id: 'mem_10',
    name: 'Sofia Rossi',
    email: 'sofia@breezeshop.co',
    workspaceId: 'ws_07',
    workspaceName: 'Breeze Commerce',
    role: 'owner',
    status: 'invited',
    lastActiveAt: '2026-12-03T11:25:00.000Z',
    createdAt: '2026-11-11T09:10:00.000Z',
  },
  {
    id: 'mem_11',
    name: 'Wei Chen',
    email: 'chen@kitesec.io',
    workspaceId: 'ws_08',
    workspaceName: 'Kite Security',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-06T16:40:00.000Z',
    createdAt: '2026-11-18T14:55:00.000Z',
  },
  {
    id: 'mem_12',
    name: 'Amira Hassan',
    email: 'amira@orbitedu.org',
    workspaceId: 'ws_09',
    workspaceName: 'Orbit Education',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-06T12:15:00.000Z',
    createdAt: '2026-11-22T08:10:00.000Z',
  },
  {
    id: 'mem_13',
    name: 'Noah Patel',
    email: 'noah@solsticegrid.com',
    workspaceId: 'ws_10',
    workspaceName: 'Solstice Energy',
    role: 'owner',
    status: 'active',
    lastActiveAt: '2026-12-07T08:20:00.000Z',
    createdAt: '2026-12-01T12:05:00.000Z',
  },
  {
    id: 'mem_14',
    name: 'Lucas Weber',
    email: 'lucas@solsticegrid.com',
    workspaceId: 'ws_10',
    workspaceName: 'Solstice Energy',
    role: 'admin',
    status: 'active',
    lastActiveAt: '2026-12-07T06:00:00.000Z',
    createdAt: '2026-12-02T09:30:00.000Z',
  },
];

function cloneSeed(): MockDatabaseState {
  return {
    workspaces: SEED_WORKSPACES.map((item) => ({ ...item })),
    members: SEED_MEMBERS.map((item) => ({ ...item })),
  };
}

function canUseStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function loadState(): MockDatabaseState {
  if (!canUseStorage()) {
    return cloneSeed();
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return cloneSeed();
  }
  try {
    const parsed = JSON.parse(raw) as MockDatabaseState;
    if (Array.isArray(parsed.workspaces) && Array.isArray(parsed.members)) {
      return parsed;
    }
  } catch {
    // Fall back to seed data if storage is corrupted
  }
  return cloneSeed();
}

let state: MockDatabaseState = loadState();
let controls: MockControls = {
  latencyMs: 0,
  forceError: false,
};

function persist(): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in mock mode
  }
}

export const mockDb = {
  getWorkspaces(): Workspace[] {
    return state.workspaces;
  },
  setWorkspaces(workspaces: Workspace[]): void {
    state.workspaces = workspaces;
    persist();
  },
  getMembers(): Member[] {
    return state.members;
  },
  setMembers(members: Member[]): void {
    state.members = members;
    persist();
  },
  reset(): void {
    state = cloneSeed();
    controls = { latencyMs: 0, forceError: false };
    if (canUseStorage()) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },
  getControls(): MockControls {
    return { ...controls };
  },
  updateControls(patch: Partial<MockControls>): MockControls {
    controls = { ...controls, ...patch };
    return { ...controls };
  },
};
