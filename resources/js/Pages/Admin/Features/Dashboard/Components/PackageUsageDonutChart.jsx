
import {
  Cell,
  Pie,
  PieChart,
  Tooltip,
  Legend,
  Label,
  Sector,
} from "recharts";

import ChartCard from "./ChartCard";
import ChartTooltip from "../../../Components/Ui/ChartTooltip";

const chartData = [
  { name: "Starter", value: 45, color: "rgb(var(--chart-1))" },
  { name: "Pro", value: 30, color: "rgb(var(--chart-2))" },
  { name: "Business", value: 18, color: "rgb(var(--chart-3))" },
  { name: "Enterprise", value: 7, color: "rgb(var(--chart-4))" },
];

const totalPackages = chartData.reduce(
  (sum, item) => sum + item.value,
  0
);

export default function PackageUsageDonutChart() {
  return (
    <ChartCard
      title="Package Distribution"
      description="Package distribution across contracted schools"
    >
      <PieChart margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
        <Pie
          data={chartData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius="55%"
          outerRadius="78%"
          paddingAngle={3}
          stroke="none"
          cornerRadius={4}
          startAngle={90}
          endAngle={-270}
          shape={(props) => (
            <Sector {...props} fill={props.payload.color} />
          )}
        >
        </Pie>

        <Tooltip content={<ChartTooltip />} />

        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{
            fontSize: "11px",
            paddingTop: "15px",
          }}
        />

        <text
          x="50%"
          y="45%"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="currentColor"
          fontSize={24}
          fontWeight={700}
        >
          {totalPackages}
        </text>

        <text
          x="50%"
          y="45%"
          dy={23}
          textAnchor="middle"
          fill="currentColor"
          opacity={0.55}
          fontSize={11}
        >
          Packages
        </text>
      </PieChart>
    </ChartCard>
  );
}
