import { createClient as createSupabaseAdminClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase-server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAGE_SIZE = 100;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error('Admin invitations require NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
  }
  return createSupabaseAdminClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

async function authorize(requirePrimary = false) {
  const supabase = await createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) {
    return { error: NextResponse.json({ error: 'Could not verify the current user.' }, { status: 401 }) };
  }
  if (!user) {
    return { error: NextResponse.json({ error: 'Sign in to manage administrators.' }, { status: 401 }) };
  }
  const { data: isAdmin, error: roleError } = await supabase.rpc('is_admin');
  if (roleError) {
    return { error: NextResponse.json({ error: 'Could not verify administrator permissions.' }, { status: 500 }) };
  }
  if (isAdmin !== true) {
    return { error: NextResponse.json({ error: 'Administrator access is required.' }, { status: 403 }) };
  }
  if (requirePrimary) {
    const { data: isPrimaryAdmin, error: primaryRoleError } = await supabase.rpc('is_primary_admin');
    if (primaryRoleError) {
      return { error: NextResponse.json({ error: 'Could not verify primary administrator permissions.' }, { status: 500 }) };
    }
    if (isPrimaryAdmin !== true) {
      return { error: NextResponse.json({ error: 'Only the main administrator can manage administrator access.' }, { status: 403 }) };
    }
  }
  return { user };
}

export async function GET() {
  const authorization = await authorize();
  if ('error' in authorization) return authorization.error;

  try {
    const adminClient = createAdminClient();
    const { data: rows, error: rowsError } = await adminClient
      .from('admins')
      .select('user_id,is_primary')
      .order('is_primary', { ascending: false })
      .order('user_id');
    if (rowsError) {
      console.error('[admin list]', rowsError.message);
      return NextResponse.json({ error: 'Could not load administrators.' }, { status: 502 });
    }

    const admins = await Promise.all(rows.map(async ({ user_id, is_primary }) => {
      const { data, error } = await adminClient.auth.admin.getUserById(user_id);
      if (error) throw error;
      return {
        id: user_id,
        email: data.user.email ?? 'Email unavailable',
        isPrimary: Boolean(is_primary),
        active: Boolean(data.user.email_confirmed_at),
        isCurrentUser: user_id === authorization.user.id,
      };
    }));

    return NextResponse.json({ admins });
  } catch (error) {
    console.error('[admin list]', error);
    return NextResponse.json({ error: 'Could not load administrators. Check the server-side Supabase service role configuration.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authorization = await authorize(true);
  if ('error' in authorization) return authorization.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'A valid JSON request is required.' }, { status: 400 });
  }

  const emailValue = body && typeof body === 'object' && 'email' in body ? body.email : null;
  if (typeof emailValue !== 'string' || emailValue.length > 254 || !EMAIL_PATTERN.test(emailValue.trim())) {
    return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }
  const passwordValue = body && typeof body === 'object' && 'password' in body ? body.password : undefined;
  if (passwordValue !== undefined && typeof passwordValue !== 'string') {
    return NextResponse.json({ error: 'Password must be text.' }, { status: 400 });
  }
  const password = typeof passwordValue === 'string' && passwordValue.length > 0 ? passwordValue : undefined;
  if (password && (password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH)) {
    return NextResponse.json({ error: `Use a password between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.` }, { status: 400 });
  }
  const email = emailValue.trim().toLowerCase();

  try {
    const adminClient = createAdminClient();
    const { data: rows, error: rowsError } = await adminClient
      .from('admins')
      .select('user_id');
    if (rowsError) throw rowsError;

    for (let page = 1; ; page += 1) {
      const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
      if (error) throw error;
      const matchedUser = data.users.find((user) => user.email?.toLowerCase() === email);
      if (matchedUser) {
        if (rows.some((row) => row.user_id === matchedUser.id)) {
          return NextResponse.json({ error: 'That email already has administrator access.' }, { status: 409 });
        }
        if (password) {
          return NextResponse.json({ error: 'That email already has an account. Leave the password blank to grant access without changing its credentials.' }, { status: 409 });
        }

        const { error: insertError } = await adminClient.from('admins').insert({ user_id: matchedUser.id });
        if (insertError) throw insertError;
        return NextResponse.json({ email, invited: false }, { status: 201 });
      }
      if (data.users.length < PAGE_SIZE) break;
    }

    if (password) {
      const { data: createdAccount, error: createError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });
      if (createError || !createdAccount.user) {
        if (createError) console.error('[admin create account]', createError.message);
        return NextResponse.json({ error: 'Could not create the administrator account. Check the Supabase Auth configuration and try again.' }, { status: 502 });
      }

      const { error: insertError } = await adminClient.from('admins').insert({ user_id: createdAccount.user.id });
      if (insertError) {
        console.error('[admin create account]', insertError.message);
        const { error: rollbackError } = await adminClient.auth.admin.deleteUser(createdAccount.user.id);
        if (rollbackError) {
          console.error('[admin create account rollback]', rollbackError.message);
          return NextResponse.json({ error: 'The account was created, but admin access could not be saved or rolled back. Check the Supabase admins table and remove the incomplete account.' }, { status: 502 });
        }
        return NextResponse.json({ error: 'Admin access could not be saved; the newly created account was rolled back.' }, { status: 502 });
      }

      return NextResponse.json({ email, invited: false, created: true }, { status: 201 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;
    const redirectTo = new URL('/admin/reset-password', siteUrl).toString();
    const { data: invitation, error: invitationError } = await adminClient.auth.admin.inviteUserByEmail(email, { redirectTo });
    if (invitationError) {
      console.error('[admin invite]', invitationError.message);
      return NextResponse.json({ error: 'Could not send the invitation. Check Supabase email/SMTP settings and try again.' }, { status: 502 });
    }

    const { error: insertError } = await adminClient.from('admins').insert({ user_id: invitation.user.id });
    if (insertError) {
      console.error('[admin invite]', insertError.message);
      return NextResponse.json({ error: 'The invitation was sent, but administrator access could not be saved. Check the Supabase admins table.' }, { status: 502 });
    }

    return NextResponse.json({ email, invited: true }, { status: 201 });
  } catch (error) {
    console.error('[admin invite]', error);
    return NextResponse.json({ error: 'Could not add that administrator. Check the server-side Supabase service role configuration.' }, { status: 500 });
  }
}