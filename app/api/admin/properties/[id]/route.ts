import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/adminAuth";
import { deleteProperty, updateProperty } from "@/lib/adminProperties";

type Ctx = { params: Promise<{ id: string }> };
const unauthorized = () => NextResponse.json({ error: "Not signed in." }, { status: 401 });
const failed = (err: unknown) =>
  NextResponse.json({ error: err instanceof Error ? err.message : "Request failed." }, { status: 400 });

export async function PATCH(request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();
  try {
    return NextResponse.json(await updateProperty((await params).id, await request.formData()));
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  if (!(await isAdmin())) return unauthorized();
  try {
    await deleteProperty((await params).id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failed(err);
  }
}
