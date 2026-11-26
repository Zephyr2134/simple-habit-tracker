import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function getUserId() {
  const { data: session, error } = await auth.getSession();
  if (error) throw error;
  return session?.user.id ?? null;
}

function unauthorized() {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

function invalidRequest() {
  return Response.json({ error: "Invalid request." }, { status: 400 });
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();
  
  await sql`
    INSERT INTO questboard_profiles (user_id)
    VALUES (${userId})
    ON CONFLICT (user_id) DO NOTHING
  `;

  const quests = await sql`
    SELECT id, objective, done, period AS category
    FROM questboard_quests
    WHERE user_id = ${userId}
    ORDER BY created_at, id
  `;

  return Response.json({ quests });
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("objective" in body) ||
    !("category" in body) ||
    typeof body.objective !== "string" ||
    typeof body.category !== "string"
  ) {
    return invalidRequest();
  }

  const objective = body.objective.trim();
  const category = body.category;
  if (!objective || objective.length > 200 || !["daily", "weekly"].includes(category)) {
    return invalidRequest();
  }

  const [quest] = await sql`
    INSERT INTO questboard_quests (user_id, objective, period)
    VALUES (${userId}, ${objective}, ${category})
    RETURNING id, objective, done, period AS category
  `;

  return Response.json({ quest }, { status: 201 });
}

export async function PATCH(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("id" in body) ||
    !("done" in body) ||
    typeof body.id !== "string" ||
    !UUID_PATTERN.test(body.id) ||
    typeof body.done !== "boolean"
  ) {
    return invalidRequest();
  }

  const [quest] = await sql`
    UPDATE questboard_quests
    SET done = ${body.done}
    WHERE id = ${body.id} AND user_id = ${userId}
    RETURNING id, objective, done, period AS category
  `;

  if (!quest) return Response.json({ error: "Quest not found." }, { status: 404 });
  return Response.json({ quest });
}

export async function DELETE(request: Request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const body: unknown = await request.json().catch(() => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("id" in body) ||
    typeof body.id !== "string" ||
    !UUID_PATTERN.test(body.id)
  ) {
    return invalidRequest();
  }

  const [quest] = await sql`
    DELETE FROM questboard_quests
    WHERE id = ${body.id} AND user_id = ${userId}
    RETURNING id
  `;

  if (!quest) return Response.json({ error: "Quest not found." }, { status: 404 });
  return Response.json({ id: quest.id });
}
