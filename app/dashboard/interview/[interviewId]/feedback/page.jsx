"use client";

import React, { useEffect, useState } from "react";

const FeedbackPage = ({ params }) => {
  const [feedbackList, setFeedbackList] = useState([]);

  useEffect(() => {
    GetFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const GetFeedback = async () => {
    try {
      const res = await fetch(`/api/feedback/${params.interviewId}`);
      const data = await res.json();
      setFeedbackList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading feedback:", err);
    }
  };

  return (
    <div className="my-10 max-w-3xl mx-auto">
      <h2 className="font-bold text-2xl mb-4 text-center">
        Interview Feedback
      </h2>

      {feedbackList.length === 0 ? (
        <p className="text-center text-gray-500">
          No feedback recorded yet.
        </p>
      ) : (
        <div className="space-y-4">
          {feedbackList.map((item) => (
            <div
              key={item.id}
              className="border rounded-lg p-4 bg-white shadow-sm"
            >
              <p className="font-semibold">
                Q: {item.question}
              </p>
              <p className="mt-1 text-sm text-gray-700">
                Your answer: {item.userAns}
              </p>
              <p className="mt-2 text-sm">
                <span className="font-semibold">Feedback:</span>{" "}
                {item.feedback}
              </p>
              <p className="mt-1 text-sm">
                <span className="font-semibold">Rating:</span>{" "}
                {item.rating}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackPage;
