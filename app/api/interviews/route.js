import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    console.log("API /api/interviews called");

    const result = await db
      .select()
      .from(MockInterview)
      .orderBy(desc(MockInterview.id));

    console.log("API /api/interviews result count:", result.length);

    return NextResponse.json(result);
  } catch (err) {
    console.error("API /api/interviews ERROR:", err);
    return NextResponse.json(
      { error: "Server error", details: String(err) },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const {
      mockId,
      jsonMockResp,
      jobPosition,
      jobDesc,
      jobExperience,
      createdBy,
      createdAt,
    } = body;

    if (
      !mockId ||
      !jsonMockResp ||
      !jobPosition ||
      !jobDesc ||
      !jobExperience ||
      !createdBy
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const resp = await db
      .insert(MockInterview)
      .values({
        mockId,
        jsonMockResp,
        jobPosition,
        jobDesc,
        jobExperience,
        createdBy,
        createdAt,
      })
      .returning({ mockId: MockInterview.mockId });

    const savedMockId = resp?.[0]?.mockId;

    return NextResponse.json({ mockId: savedMockId });
  } catch (err) {
    console.error("API /api/interviews POST ERROR:", err);
    return NextResponse.json(
      { error: "Server error", details: String(err) },
      { status: 500 }
    );
  }
}
