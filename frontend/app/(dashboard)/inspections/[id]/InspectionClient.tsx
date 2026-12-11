"use client";

import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

export function AiScoreDonut({ score }: { score: number }) {
  const color = score >= 80 ? "#10b981" : score >= 60 ? "#f59e0b" : "#ef4444";
  // The ring keeps the bright status colour; the number uses a darker shade of it so it stays
  // readable on white (the bright amber and green read below 3:1).
  const textColor = score >= 80 ? "#047857" : score >= 60 ? "#b45309" : "#b91c1c";
  return (
    <div className="relative flex items-center justify-center w-28 h-28">
      {/* The donut box is a fixed 112 px (w-28 h-28), so the chart gets a fixed size instead of a
          ResponsiveContainer, which measures -1 on its first render and logs a console warning. */}
      <RadialBarChart width={112} height={112} cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" data={[{ value: score, fill: color }]} startAngle={90} endAngle={-270}>
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar background={{ fill: "#f1f5f9" }} dataKey="value" cornerRadius={4} />
      </RadialBarChart>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold" style={{ color: textColor }}>{score}</span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}
