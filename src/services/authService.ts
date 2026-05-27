import { ApiError, apiRequest } from "@/services/api";
import type {
  AuthSession,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

const DEMO_USER_KEY = "moneymate_demo_user";

const createDemoSession = (user: User): AuthSession => ({
  token: `moneymate-demo-${user.id}`,
  user,
});

const persistUser = (user: User) => {
  window.localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
};

const readPersistedUser = () => {
  const stored = window.localStorage.getItem(DEMO_USER_KEY);

  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored) as User;
  } catch {
    return null;
  }
};

interface ApiUser {
  id: string;
  name: string;
  email: string;
  role?: string;
  plan?: string;
  joinedAt?: string;
  createdAt?: string;
}

interface ApiSession {
  token: string;
  user: ApiUser;
}

const mapApiUser = (user: ApiUser): User => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role ?? "Owner",
  plan: user.plan ?? "Premium",
  joinedAt: user.joinedAt ?? user.createdAt ?? new Date().toISOString(),
});

export const authService = {
  async login(payload: LoginPayload) {
    try {
      const session = await apiRequest<ApiSession>("/auth/login", {
        method: "POST",
        body: payload,
      });

      return {
        token: session.token,
        user: mapApiUser(session.user),
      } satisfies AuthSession;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      const user =
        readPersistedUser() ??
        ({
          id: "demo-user",
          name: "Alex Money",
          email: payload.email,
          role: "Owner",
          plan: "Premium",
          joinedAt: new Date().toISOString(),
        } satisfies User);

      persistUser(user);
      return createDemoSession(user);
    }
  },

  async register(payload: RegisterPayload) {
    try {
      const session = await apiRequest<ApiSession>("/auth/register", {
        method: "POST",
        body: payload,
      });

      return {
        token: session.token,
        user: mapApiUser(session.user),
      } satisfies AuthSession;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }

      const user: User = {
        id: crypto.randomUUID(),
        name: payload.name,
        email: payload.email,
        role: "Owner",
        plan: "Premium",
        joinedAt: new Date().toISOString(),
      };

      persistUser(user);
      return createDemoSession(user);
    }
  },

  async getCurrentUser(token: string) {
    try {
      const user = await apiRequest<ApiUser>("/auth/me", { token });
      return mapApiUser(user);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          return null;
        }

        throw error;
      }

      return readPersistedUser();
    }
  },
};
