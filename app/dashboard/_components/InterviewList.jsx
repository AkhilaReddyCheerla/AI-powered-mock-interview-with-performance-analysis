"use client";
import { useUser } from "@clerk/nextjs";
import React, { useEffect, useState } from "react";
import InterviewItemCard from "./InterviewItemCard";
import { Skeleton } from "@/components/ui/skeleton";

const InterviewList = () => {
  const { user, isLoaded } = useUser();
  const [interviewList, setInterviewList] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoaded || !user) return;
    getInterviewList();
  }, [isLoaded, user]);

  const getInterviewList = async () => {
    try {
      setLoading(true);

      const res = await fetch("/api/interviews");
      if (!res.ok) {
        console.error("Failed to fetch interviews");
        setInterviewList([]);
        return;
      }

      const data = await res.json();
      setInterviewList(data);
    } catch (error) {
      console.error("Error fetching interviews:", error);
      setInterviewList([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interview</h2>

      {loading || interviewList === null ? (
        <Skeleton className="w-[100px] h-[20px] rounded-full" />
      ) : interviewList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">
          {interviewList.map((interview, index) => (
            <InterviewItemCard key={index} interview={interview} />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-gray-500">No interviews yet.</p>
      )}
    </div>
  );
};

export default InterviewList;
