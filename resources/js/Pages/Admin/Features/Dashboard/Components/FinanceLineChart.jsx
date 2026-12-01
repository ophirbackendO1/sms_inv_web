import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ChartCard from "./ChartCard";
import ChartTooltip from "../../../Components/Ui/ChartTooltip";

const chartData = [
  { month: "Jan", profit: 120000, expense: 100000 },
  { month: "Feb", profit: 12000, expense: 10000 },
  { month: "Mar", profit: 190000, expense: 100000 },
  { month: "Apr", profit: 10000, expense: 10000 },
  { month: "May", profit: 12000, expense: 1000 },
  { month: "May", profit: 1200, expense: 1000 },
  { month: "May", profit: 12000, expense: 10090 },
  { month: "May", profit: 124000, expense: 10000 },
];

const formatAmount = (value) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

export default function FinanceLineChart() {
  const totalProfit = chartData.reduce(
    (sum, item) => sum + item.profit,
    0
  );

  const totalExpense = chartData.reduce(
    (sum, item) => sum + item.expense,
    0
  );

  return (
    <ChartCard
      title="Finance Overview"
      description="Profit and expense trends"
      stats={[
        { label: "Total Profit", value: formatAmount(totalProfit) },
        { label: "Total Expense", value: formatAmount(totalExpense) },
      ]}>
      <LineChart
        data={chartData}
        margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
        className="p-2"
      >
        <CartesianGrid
          vertical={false}
          stroke="currentColor"
          strokeOpacity={0.08}
          strokeDasharray="3 3"
        />

        <XAxis
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.55 }}
          dy={10}
        />

        <YAxis
          axisLine={false}
          tickLine={false}
          tickFormatter={formatAmount}
          tick={{ fill: "currentColor", fontSize: 11, opacity: 0.55 }}
          width={45}
        />

        <Tooltip content={<ChartTooltip />} />

        <Legend
          iconType="circle"
          iconSize={7}
          wrapperStyle={{
            fontSize: "11px",
            paddingBottom: "15px",
          }}
        />

        <Line
          type="linear"
          dataKey="profit"
          name="Profit"
          stroke="green"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, strokeWidth: 0 }}
        />

        <Line
          type="linear"
          dataKey="expense"
          name="Expense"
          stroke="red"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 5, strokeWidth: 0 }}
        />
      </LineChart>
    </ChartCard>
  );
}
