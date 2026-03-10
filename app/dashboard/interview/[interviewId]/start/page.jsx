// app/dashboard/interview/[interviewId]/start/page.jsx
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { eq } from "drizzle-orm";
import StartInterviewClient from "./start-client";

// ❌ no "use client" here

export default async function StartInterview({ params }) {
  const result = await db
    .select()
    .from(MockInterview)
    .where(eq(MockInterview.mockId, params.interviewId));

  const interviewData = result[0];

  let mockInterviewQuestion = [];
  try {
    if (interviewData?.jsonMockResp) {
      mockInterviewQuestion = JSON.parse(interviewData.jsonMockResp);
    }
  } catch (e) {
    console.error("Failed to parse jsonMockResp", e);
  }

  return (
    <StartInterviewClient
      interviewData={interviewData}
      mockInterviewQuestion={mockInterviewQuestion}
    />
  );
}
