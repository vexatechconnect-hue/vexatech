import { NextResponse } from "next/server";
import { db } from "../../../lib/firebase-admin";
import { cookies } from "next/headers";
import { verifyToken } from "../../../lib/auth";
import admin from "firebase-admin";
import { sendCustomCandidateEmail } from "../../../lib/notifications";

async function isAuthorized() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token")?.value;
  if (!token) return false;
  return verifyToken(token);
}

export async function GET() {
  if (!await isAuthorized()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    const snapshot = await db.collection("careerApplications").orderBy("createdAt", "desc").get();
    const applications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json(applications);
  } catch (error) {
    console.error("Failed to fetch applications:", error);
    return NextResponse.json({ error: "Failed to fetch applications" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!await isAuthorized()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, action, ...data } = await req.json();
    if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 });

    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    const docRef = db.collection("careerApplications").doc(id);

    if (action === "toggle_star") {
      const { starred } = data;
      await docRef.update({
        starred: !!starred,
        updatedAt: Date.now(),
      });
      return NextResponse.json({ success: true });
    }

    if (action === "add_note") {
      const { noteText, author } = data;
      if (!noteText || !author) {
        return NextResponse.json({ error: "Missing note text or author signature" }, { status: 400 });
      }

      const newNote = {
        id: Math.random().toString(36).slice(2, 9),
        text: noteText,
        author,
        createdAt: Date.now(),
      };

      await docRef.update({
        notes: admin.firestore.FieldValue.arrayUnion(newNote),
        updatedAt: Date.now(),
      });

      return NextResponse.json({ success: true, note: newNote });
    }

    if (action === "send_email") {
      const { template, subject, body, sender } = data;
      if (!template || !subject || !body || !sender) {
        return NextResponse.json({ error: "Missing email template details" }, { status: 400 });
      }

      const docSnap = await docRef.get();
      if (!docSnap.exists) {
        return NextResponse.json({ error: "Candidate profile not found" }, { status: 404 });
      }

      const candidate = docSnap.data();
      const candidateEmail = candidate?.email;
      if (!candidateEmail) {
        return NextResponse.json({ error: "Candidate profile lacks an email address" }, { status: 400 });
      }

      // Send the email
      await sendCustomCandidateEmail(candidateEmail, subject, body);

      // Append to email log
      const newEmailLog = {
        id: Math.random().toString(36).slice(2, 9),
        type: template,
        subject,
        body,
        sentAt: Date.now(),
        sender,
      };

      await docRef.update({
        emailLogs: admin.firestore.FieldValue.arrayUnion(newEmailLog),
        updatedAt: Date.now(),
      });

      return NextResponse.json({ success: true, log: newEmailLog });
    }

    // Default status/field updates
    await docRef.update({
      ...data,
      updatedAt: Date.now(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update application:", error);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!await isAuthorized()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing ID parameter" }, { status: 400 });

    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    await db.collection("careerApplications").doc(id).delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete application:", error);
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
  }
}
