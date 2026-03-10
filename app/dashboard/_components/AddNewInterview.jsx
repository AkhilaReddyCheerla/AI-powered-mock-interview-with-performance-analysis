"use client";

import React, { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoaderCircle } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { useUser } from "@clerk/nextjs";
import moment from "moment";
import { useRouter } from "next/navigation";

const AddNewInterview = () => {
  const [openDailog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, isLoaded } = useUser();
  const router = useRouter();

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!isLoaded || !user) {
      alert("User not authenticated");
      return;
    }

    setLoading(true);

    try {
      // 1) Call our backend AI route (Gemini) to generate questions
      const aiRes = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: jobPosition,
          description: jobDesc,
          experience: jobExperience,
        }),
      });

      if (!aiRes.ok) {
        console.error("AI API failed", await aiRes.text());
        alert("Something went wrong while generating questions.");
        setLoading(false);
        return;
      }

      const aiData = await aiRes.json();
      const questions = aiData.questions;

      if (!questions || !Array.isArray(questions) || questions.length === 0) {
        alert("AI did not return valid questions.");
        setLoading(false);
        return;
      }

      const questionsJson = JSON.stringify(questions);

      // 2) Save interview + questions to DB via backend API
      const saveRes = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mockId: uuidv4(),
          jsonMockResp: questionsJson,
          jobPosition,
          jobDesc,
          jobExperience,
          createdBy: user.primaryEmailAddress?.emailAddress,
          createdAt: moment().format("YYYY-MM-DD"),
        }),
      });

      if (!saveRes.ok) {
        console.error("Save API failed", await saveRes.text());
        alert("Something went wrong while saving the interview.");
        setLoading(false);
        return;
      }

      const data = await saveRes.json();
      const mockId = data?.mockId;

      if (mockId) {
        setOpenDialog(false);
        router.push("/dashboard/interview/" + mockId);
      } else {
        alert("Interview saved but mockId missing in response.");
      }
    } catch (error) {
      console.error("Error creating interview:", error);
      alert("Something went wrong while creating the interview.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        className="p-10 rounded-lg border bg-secondary hover:scale-105 hover:shadow-sm transition-all cursor-pointer"
        onClick={() => setOpenDialog(true)}
      >
        <h2 className="text-lg text-center">+ Add New</h2>
      </div>

      <Dialog open={openDailog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your job interviewing
            </DialogTitle>

            <DialogDescription>
              <form onSubmit={onSubmit}>
                <div className="my-3">
                  <div className="mt-7 my-3">
                    <label>Job Role</label>
                    <Input
                      required
                      value={jobPosition}
                      onChange={(e) => setJobPosition(e.target.value)}
                    />
                  </div>

                  <div className="my-5">
                    <label>Job Description</label>
                    <Textarea
                      required
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                    />
                  </div>

                  <div className="my-5">
                    <label>Years of Experience</label>
                    <Input
                      type="number"
                      required
                      value={jobExperience}
                      onChange={(e) => setJobExperience(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-5 justify-end">
                  <Button type="button" onClick={() => setOpenDialog(false)}>
                    Cancel
                  </Button>

                  <Button type="submit" disabled={loading || !isLoaded}>
                    {loading ? (
                      <>
                        <LoaderCircle className="animate-spin" />
                        Generating
                      </>
                    ) : (
                      "Start Interview"
                    )}
                  </Button>
                </div>
              </form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddNewInterview;
