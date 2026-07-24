import { NextResponse } from "next/server";
import { db } from "../../lib/firebase-admin";
import { sendCareerNotifications } from "../../lib/notifications";
import { checkRateLimit } from "../../lib/rate-limiter";

export async function POST(req: Request) {
  try {
    // 1. Rate Limiting Check
    const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "127.0.0.1";
    const limitStatus = checkRateLimit(ip);
    if (!limitStatus.allowed) {
      return NextResponse.json({
        error: "Too many submissions. Please wait an hour before submitting again.",
      }, { status: 429 });
    }

    const data = await req.json();

    // Basic validation (excluding resumeURL/FileName which are uploaded next in client background)
    const requiredFields = [
      "fullName",
      "email",
      "phone",
      "city",
      "state",
      "position",
      "experience",
      "qualification",
      "skills",
      "coverLetter",
    ];

    for (const field of requiredFields) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 });
      }
    }

    // 2. Duplicate Application Check
    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    console.log("📡 Collection name: careerApplications. Running duplicate application check...");
    const duplicateQuery = await db.collection("careerApplications")
      .where("email", "==", data.email)
      .where("position", "==", data.position)
      .limit(1)
      .get();

    if (!duplicateQuery.empty) {
      return NextResponse.json({
        error: "You have already applied for this position. If you need to update your resume, please contact us at vexatech.connect@gmail.com.",
      }, { status: 400 });
    }

    // 3. Sequential ID Generation via Transaction
    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    console.log("📡 Document creation step: Fetching counter for careerApplications...");
    const counterRef = db.collection("counters").doc("careerApplications");
    let nextIdVal = 1;
    const currentYear = new Date().getFullYear();

    await db.runTransaction(async (transaction) => {
      const counterDoc = await transaction.get(counterRef);
      if (counterDoc.exists) {
        const counterData = counterDoc.data();
        if (counterData && typeof counterData.value === "number") {
          nextIdVal = counterData.value + 1;
        }
      }
      transaction.set(counterRef, { value: nextIdVal }, { merge: true });
    });

    const appId = `VTX-${currentYear}-${String(nextIdVal).padStart(4, "0")}`;

    const application = {
      appId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      city: data.city,
      state: data.state,
      position: data.position,
      experience: data.experience,
      qualification: data.qualification,
      currentCompanyCollege: data.currentCompanyCollege || "",
      noticePeriod: data.noticePeriod || "",
      expectedSalary: data.expectedSalary || "",
      skills: data.skills,
      coverLetter: data.coverLetter,
      linkedin: data.linkedin || "",
      portfolio: data.portfolio || "",
      resumeURL: "",
      resumeFileName: "",
      status: "Uploading Resume...",
      createdAt: Date.now(),
    };

    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    console.log(`📡 Document creation step: Committing applicant document ${appId} to collection: careerApplications`);
    // Save to Firestore
    await db.collection("careerApplications").doc(appId).set(application);
    console.log("✅ Document creation step complete.");

    return NextResponse.json({
      success: true,
      message: "Application metadata initialized. Resume upload needed.",
      appId,
    }, { status: 200 });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    console.error("❌ Career application API failure:", error);
    return NextResponse.json({ error: "Internal Server Error", details: errMsg }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const data = await req.json();
    const { appId, status, resumeURL, resumeFileName } = data;

    if (!appId) {
      return NextResponse.json({ error: "Missing appId parameter" }, { status: 400 });
    }
    if (!status) {
      return NextResponse.json({ error: "Missing status parameter" }, { status: 400 });
    }

    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    console.log(`📡 Document update step: Locating document ${appId} in collection: careerApplications`);
    const docRef = db.collection("careerApplications").doc(appId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const updates: Record<string, string | number> = {
      status,
      updatedAt: Date.now(),
    };

    if (status === "New") {
      if (!resumeURL || !resumeFileName) {
        return NextResponse.json({ error: "Missing resume details for completion" }, { status: 400 });
      }
      updates.resumeURL = resumeURL;
      updates.resumeFileName = resumeFileName;
      updates.uploadedAt = Date.now();
    }

    if (!db) {
      throw new Error("Firestore database failed to initialize.");
    }
    console.log(`📡 Document update step: Updating document ${appId} in collection: careerApplications`);
    await docRef.update(updates);
    console.log("✅ Document update step complete.");

    // If status is "New", trigger notifications
    if (status === "New") {
      const fullDoc = {
        ...(docSnap.data() as Record<string, unknown>),
        ...updates,
      } as unknown as Parameters<typeof sendCareerNotifications>[0];
      try {
        await sendCareerNotifications(fullDoc);
      } catch (emailError) {
        console.error("Email notification error in PATCH:", emailError);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Status updated to ${status}`,
    }, { status: 200 });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    console.error("PATCH career application API failure:", error);
    return NextResponse.json({ error: "Internal Server Error", details: errMsg }, { status: 500 });
  }
}
