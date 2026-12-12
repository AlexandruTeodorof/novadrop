import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(req: NextRequest) {
  const demoKey = req.nextUrl.searchParams.get("key");
  if (demoKey !== process.env.DEMO_KEY) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const serviceClient = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  // Find Ana's auth user
  const { data: users, error: listErr } =
    await serviceClient.auth.admin.listUsers({ perPage: 100 });

  if (listErr || !users?.users) {
    return NextResponse.json({ error: "user_lookup_failed" }, { status: 500 });
  }

  const ana = users.users.find(
    (u) => u.email === "ana@demo.novadrop.local",
  );
  if (!ana) {
    return NextResponse.json({ error: "ana_not_found" }, { status: 404 });
  }

  // Sign in as Ana using email/password
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // ignore in route handlers
          }
        },
      },
    },
  );

  const { error: signInErr } = await supabase.auth.signInWithPassword({
    email: "ana@demo.novadrop.local",
    password: "demo1234",
  });

  if (signInErr) {
    return NextResponse.json(
      { error: "sign_in_failed", details: signInErr.message },
      { status: 500 },
    );
  }

  return NextResponse.redirect(new URL("/feed", req.url));
}
