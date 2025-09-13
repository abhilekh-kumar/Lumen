import React, { useState } from "react";

const questions = [
  {
    id: 1,
    question: "What is the place value of 5 in 4567?",
    options: ["5 ones", "5 tens", "5 hundreds", "5 thousands"],
    correct: "5 hundreds",
  },
  {
    id: 2,
    question: "Which is the largest 4-digit number?",
    options: ["9999", "1000", "9000", "9990"],
    correct: "9999",
  },
  {
    id: 3,
    question: "What is 1234 in Roman numerals?",
    options: ["MCCXXXIV", "MCD", "MCCXXXV", "MCCXXXIV"],
    correct: "MCCXXXIV",
  },
  {
    id: 4,
    question: "How many thousands are there in 1 lakh?",
    options: ["10", "100", "1000", "10000"],
    correct: "100",
  },
  {
    id: 5,
    question: "What is the successor of 999?",
    options: ["998", "999", "1000", "1001"],
    correct: "1000",
  },
];

const LearnWindow = () => {
  const [dailyGoal, setDailyGoal] = useState("");
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});

  const handleAnswerChange = (id: number, option: string) => {
    setAnswers((prev) => ({ ...prev, [id]: option }));
  };

  return (
    <div className="flex flex-col gap-6 p-4">
      {/* Video Section */}
      <section className="w-full">
        <h2 className="text-2xl font-bold mb-2">
          Number System Video (Khan Academy)
        </h2>
        <iframe
          width="100%"
          height="400"
          src="https://www.youtube.com/embed/Y7X1OLcsQ7s" // Example Khan Academy video on Number Systems
          title="Khan Academy Number System"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </section>

      {/* Daily Goal Section */}
      <section className="w-full mt-4">
        <h2 className="text-xl font-bold mb-2">Set Your Daily Study Goal</h2>
        <input
          type="number"
          value={dailyGoal}
          onChange={(e) => setDailyGoal(e.target.value)}
          placeholder="Enter hours (e.g., 2)"
          className="border border-gray-300 p-2 rounded w-full max-w-xs"
          min="0"
          step="0.5"
        />
      </section>

      {/* Questions Section */}
      <section className="w-full mt-4">
        <h2 className="text-xl font-bold mb-2">Practice Questions (MCQ)</h2>
        {questions.map((q) => (
          <div key={q.id} className="mb-6 border-b pb-4">
            <p className="font-semibold mb-2">{q.question}</p>
            {q.options.map((option, index) => (
              <div key={index} className="flex items-center mb-1">
                <input
                  type="radio"
                  id={`${q.id}-${index}`}
                  name={`question-${q.id}`}
                  value={option}
                  checked={answers[q.id] === option}
                  onChange={() => handleAnswerChange(q.id, option)}
                  className="mr-2"
                />
                <label htmlFor={`${q.id}-${index}`}>{option}</label>
              </div>
            ))}
            {answers[q.id] && (
              <p
                className={`mt-2 ${
                  answers[q.id] === q.correct
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {answers[q.id] === q.correct
                  ? "Correct!"
                  : "Incorrect. Try again!"}
              </p>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

export default LearnWindow;
