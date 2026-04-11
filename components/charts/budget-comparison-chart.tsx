"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function BudgetComparisonChart({
  data
}: {
  data: Array<{ category: string; budgeted: number; actual: number }>;
}) {
  return (
    <div className="h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.18)" />
          <XAxis dataKey="category" tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "#94a3b8" }} />
          <YAxis tickLine={false} axisLine={false} fontSize={12} tick={{ fill: "#94a3b8" }} />
          <Tooltip
            contentStyle={{
              borderRadius: 16,
              border: "1px solid rgba(148,163,184,0.2)",
              boxShadow: "0 18px 40px rgba(15,23,42,0.12)",
              background: "rgba(255,255,255,0.97)",
              fontSize: 13,
            }}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={((value: any, name: any) => [
              Number(value).toLocaleString(),
              name === "budgeted" ? "Budget" : "Actual"
            ]) as any}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            formatter={(value: string) => (value === "budgeted" ? "Budget" : "Actual Spending")}
          />
          <Bar dataKey="budgeted" fill="#a5b4fc" radius={[6, 6, 0, 0]} name="budgeted" />
          <Bar dataKey="actual" fill="#4f46e5" radius={[6, 6, 0, 0]} name="actual" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
