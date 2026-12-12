import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { stub } from "https://deno.land/std@0.224.0/testing/mock.ts";

// Every request is intercepted: these tests never contact Cloud or delete users.
type Handler = (request: Request) => Response | Promise<Response>;
let handler: Handler | undefined;
const serveStub = stub(Deno, "serve", (...args: unknown[]) => {
  const callback = args.find((arg) => typeof arg === "function");
  assertExists(callback);
  handler = callback as Handler;
  return {} as ReturnType<typeof Deno.serve>;
});
try {
  await import("./index.ts");
} finally {
  serveStub.restore();
}
assertExists(handler);
const handleRequest = handler;

const callerId = "00000000-0000-4000-8000-000000000001";
const targetId = "00000000-0000-4000-8000-000000000002";
const ownerEmail = "marcelloborbas@gmail.com";

type MockOptions = {
  authenticated?: boolean;
  admin?: boolean;
  targetAdmin?: boolean;
  targetFound?: boolean;
};

async function withMockBackend(
  options: MockOptions,
  test: (state: { deleteCalls: number }) => Promise<void>,
) {
  const state = { deleteCalls: 0 };
  const envStub = stub(Deno.env, "get", (name: string) => {
    if (name === "SUPABASE_URL") return "https://admin-delete-tests.invalid";
    if (name === "SUPABASE_ANON_KEY") return "test-only-anon-key";
    if (name === "SUPABASE_SERVICE_ROLE_KEY") return "test-only-service-key";
    return undefined;
  });
  const fetchStub = stub(globalThis, "fetch", async (input: string | URL | Request, init?: RequestInit) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    assertEquals(url.origin, "https://admin-delete-tests.invalid");

    if (url.pathname === "/auth/v1/user") {
      if (options.authenticated === false) {
        return Response.json({ error_code: "bad_jwt", msg: "token is expired" }, { status: 403 });
      }
      return Response.json({ id: callerId, email: ownerEmail, aud: "authenticated", role: "authenticated" });
    }
    if (url.pathname === "/rest/v1/rpc/is_admin") {
      const body = await request.json() as { _uid: string };
      return Response.json(body._uid === callerId ? options.admin !== false : options.targetAdmin === true);
    }
    if (url.pathname === `/auth/v1/admin/users/${targetId}`) {
      if (request.method === "GET") {
        if (options.targetFound === false) {
          return Response.json({ message: "User not found" }, { status: 404 });
        }
        return Response.json({ id: targetId, email: "person@example.test", aud: "authenticated" });
      }
      if (request.method === "DELETE") {
        state.deleteCalls++;
        return Response.json({});
      }
    }
    throw new Error(`Unexpected external request: ${request.method} ${url.pathname}`);
  });
  try {
    await test(state);
  } finally {
    fetchStub.restore();
    envStub.restore();
  }
}

async function submit(targetUser: unknown = targetId) {
  const response = await handleRequest(new Request("https://admin-delete-tests.invalid/admin-delete-user", {
    method: "POST",
    headers: { Authorization: "Bearer test-only-token", "Content-Type": "application/json" },
    body: JSON.stringify({ target_user: targetUser }),
  }));
  return { status: response.status, body: await response.json() };
}

Deno.test("an authorized owner can delete only a mocked regular account", async () => {
  await withMockBackend({}, async (state) => {
    assertEquals(await submit(), { status: 200, body: { ok: true } });
    assertEquals(state.deleteCalls, 1);
  });
});

Deno.test("an expired session is rejected before any deletion", async () => {
  await withMockBackend({ authenticated: false }, async (state) => {
    const result = await submit();
    assertEquals(result.status, 401);
    assertEquals(result.body.code, "SESSION_EXPIRED");
    assertEquals(state.deleteCalls, 0);
  });
});

Deno.test("a non-administrator is rejected by the server", async () => {
  await withMockBackend({ admin: false }, async (state) => {
    const result = await submit();
    assertEquals(result.status, 403);
    assertEquals(result.body.code, "ADMIN_REQUIRED");
    assertEquals(state.deleteCalls, 0);
  });
});

Deno.test("administrator accounts and the connected owner are protected", async () => {
  await withMockBackend({ targetAdmin: true }, async (state) => {
    const result = await submit();
    assertEquals(result.status, 403);
    assertEquals(result.body.code, "ACCOUNT_PROTECTED");
    assertEquals(state.deleteCalls, 0);
  });
  await withMockBackend({}, async (state) => {
    const result = await submit(callerId);
    assertEquals(result.status, 403);
    assertEquals(result.body.code, "ACCOUNT_PROTECTED");
    assertEquals(state.deleteCalls, 0);
  });
});

Deno.test("invalid identifiers and missing users never reach deletion", async () => {
  await withMockBackend({}, async (state) => {
    const result = await submit("not-a-uuid");
    assertEquals(result.status, 400);
    assertEquals(result.body.code, "INVALID_INPUT");
    assertEquals(state.deleteCalls, 0);
  });
  await withMockBackend({ targetFound: false }, async (state) => {
    const result = await submit();
    assertEquals(result.status, 404);
    assertEquals(result.body.code, "USER_NOT_FOUND");
    assertEquals(state.deleteCalls, 0);
  });
});
