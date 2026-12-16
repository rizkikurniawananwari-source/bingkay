export interface AuthUser {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  role: "customer" | "admin";
  createdAt: string;
}

interface StoredAccount extends AuthUser {
  password: string;
}

const SESSION_KEY = "bingkay.auth.session.v1";
const ACCOUNTS_KEY = "bingkay.auth.accounts.v1";

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: "cust-demo",
    name: "Rania Putri",
    email: "rania@bingkay.ar",
    whatsapp: "0812-3456-7890",
    role: "customer",
    password: "password123",
    createdAt: "2026-12-01T00:00:00.000Z",
  },
  {
    id: "admin-demo",
    name: "Admin Bingkay AR",
    email: "admin@bingkay.ar",
    whatsapp: "6281234567890",
    role: "admin",
    password: "admin123",
    createdAt: "2026-12-01T00:00:00.000Z",
  },
];

function readAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as StoredAccount[];
    }
  } catch {}
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
  } catch {}
  return DEFAULT_ACCOUNTS;
}

function writeAccounts(list: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
  } catch {}
}

export function getSessionUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function listRegisteredCustomers(): AuthUser[] {
  return readAccounts()
    .filter((a) => a.role === "customer")
    .map(({ password: _p, ...rest }) => rest);
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
}

export function updateProfile(patch: Partial<Pick<AuthUser, "name" | "whatsapp">>): AuthUser | null {
  const cur = getSessionUser();
  if (!cur) return null;
  const updated: AuthUser = {
    ...cur,
    name: patch.name?.trim() || cur.name,
    whatsapp: patch.whatsapp?.trim() ?? cur.whatsapp,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  } catch {}
  const accounts = readAccounts().map((a) =>
    a.id === cur.id ? { ...a, name: updated.name, whatsapp: updated.whatsapp } : a
  );
  writeAccounts(accounts);
  return updated;
}

export function loginWithCredentials(
  identifier: string,
  password: string,
  requiredRole?: "customer" | "admin"
): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const idClean = identifier.trim().toLowerCase();
  if (!idClean || !password.trim()) {
    return { ok: false, error: "Email/WhatsApp dan password wajib diisi." };
  }
  const accounts = readAccounts();
  const found = accounts.find(
    (a) =>
      (a.email.toLowerCase() === idClean || a.whatsapp.replace(/\D/g, "") === idClean.replace(/\D/g, "")) &&
      a.password === password
  );
  if (!found) {
    return { ok: false, error: "Email/WhatsApp atau password belum cocok." };
  }
  if (requiredRole && found.role !== requiredRole) {
    return {
      ok: false,
      error:
        requiredRole === "admin"
          ? "Akun ini bukan akun Admin Bingkay AR."
          : "Silakan masuk lewat halaman Admin untuk akun ini.",
    };
  }
  const { password: _p, ...user } = found;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {}
  return { ok: true, user };
}

export function registerCustomer(payload: {
  name: string;
  email: string;
  whatsapp: string;
  password: string;
}): { ok: true; user: AuthUser } | { ok: false; error: string } {
  const name = payload.name.trim();
  const email = payload.email.trim().toLowerCase();
  const whatsapp = payload.whatsapp.trim();
  const password = payload.password.trim();

  if (!name || !email || !password) {
    return { ok: false, error: "Nama, email, dan password wajib diisi." };
  }
  if (password.length < 6) {
    return { ok: false, error: "Password minimal 6 karakter." };
  }
  const accounts = readAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email)) {
    return { ok: false, error: "Email ini sudah terdaftar. Silakan masuk saja." };
  }

  const created: StoredAccount = {
    id: `cust-${Date.now()}`,
    name,
    email,
    whatsapp,
    role: "customer",
    password,
    createdAt: new Date().toISOString(),
  };
  writeAccounts([created, ...accounts]);
  const { password: _p, ...user } = created;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {}
  return { ok: true, user };
}
