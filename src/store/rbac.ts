import { create } from 'zustand';
import storage from '../utils/secureStorage';

export type Role = 'admin' | 'clerk' | 'member' | 'guest';
export type Permission =
  | 'meetings.view' | 'meetings.manage'
  | 'invitations.view' | 'invitations.manage'
  | 'agenda.view' | 'agenda.manage'
  | 'documents.view' | 'documents.manage'
  | 'minutes.view' | 'minutes.manage'
  | 'decisions.view' | 'decisions.manage'
  | 'archive.view' | 'archive.manage';

const rolePerms: Record<Role, Permission[]> = {
  admin: ['meetings.view','meetings.manage','invitations.view','invitations.manage','agenda.view','agenda.manage','documents.view','documents.manage','minutes.view','minutes.manage','decisions.view','decisions.manage','archive.view','archive.manage'],
  clerk: ['meetings.view','meetings.manage','invitations.view','invitations.manage','agenda.view','agenda.manage','documents.view','documents.manage','minutes.view','minutes.manage','decisions.view','decisions.manage','archive.view'],
  member: ['meetings.view','invitations.view','agenda.view','documents.view','minutes.view','decisions.view','archive.view'],
  guest: ['meetings.view','agenda.view','documents.view']
};

interface User { id: string; name: string; roles: Role[]; mfaVerified?: boolean; token?: string; }
interface AuthState { user?: User; login: (user: User, ttlMs?: number) => void; logout: () => void; can: (p: Permission) => boolean; }

const SESSION_KEY = 'session:user';

const initialUser = storage.get<User>(SESSION_KEY) || undefined;

export const useAuth = create<AuthState>((set, get) => ({
  user: initialUser,
  login: (user, ttlMs = 8 * 60 * 60 * 1000) => {
    storage.set(SESSION_KEY, user, { ttlMs });
    set({ user });
  },
  logout: () => {
    storage.remove(SESSION_KEY);
    set({ user: undefined });
  },
  can: (p) => {
    const u = get().user; if (!u) return false;
    const perms = new Set<Permission>();
    u.roles.forEach(r => rolePerms[r].forEach(x => perms.add(x)));
    return perms.has(p);
  },
}));