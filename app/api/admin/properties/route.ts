import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { createProperty, listAll } from "@/lib/adminProperties";

const unauthorized = () => NextResponse.json({ error: "Not signed in." }, { status: 401 });
const failed = (err: unknown) =>
  NextResponse.json({ error: err instanceof Error ? err.message : "Request failed." }, { status: 400 });

export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  try {
    return NextResponse.json({ properties: await listAll() });
  } catch (err) {
    return failed(err);
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return unauthorized();
  try {
    return NextResponse.json(await createProperty(await request.formData()), { status: 201 });
  } catch (err) {
    return failed(err);
  }
}
