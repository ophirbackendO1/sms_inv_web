import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard";
import ChartTooltip from "../../../Components/Ui/ChartTooltip";

const chartData = [
  { id: 1, label: "Jan", value: 12 },
  { id: 2, label: "Feb", value: 10 },
  { id: 3, label: "Mar", value: 9 },
  { id: 4, label: "Apr", value: 12 },
  { id: 5, label: "May", value: 12 },
  { id: 6, label: "Jun", value: 12 },
  { id: 7, label: "Jul", value: 12 },
  { id: 8, label: "Aug", value: 2 },
  { id: 9, label: "Sep", value: 12 },
  { id: 10, label: "Oct", value: 32 },
  { id: 11, label: "Nov", value: 2 },
  { id: 12, label: "Dec", value: 12 },
];

export default function MonthlyRegisteredSchoolsBarChart() {
  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <ChartCard title="Monthly Registered Schools" description="School registration overview" stats={[
      { label: "Total Schools", value: total }
    ]}>
      <BarChart
        data={chartData}
        margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
        barCategoryGap="35%"
      >
        <CartesianGrid
          vertical={false}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeDasharray="3 3"
        />

        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.55 }}
          dy={10}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          allowDecimals={false}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.55 }}
          width={35}
        />

        <Tooltip
          content={<ChartTooltip />}
          cursor={{ fill: "currentColor", opacity: 0.04 }}
        />

        <Bar
          dataKey="value"
          fill="rgb(var(--primary))"
          radius={[5, 5, 0, 0]}
          barSize={40}
        />
      </BarChart>
    </ChartCard>
  );
}
