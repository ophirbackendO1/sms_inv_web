import { ResponsiveContainer } from "recharts";
import Card from "../../../Components/Ui/Card";

export default function ChartCard({
  title,
  description,
  stats = [],
  children,
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {description}
          </p>
        </div>

        {stats.length > 0 && (
          <div className="flex gap-5">
            {stats.map((stat, index) => (
              <div key={index} className="text-right">
                <p className="text-xl font-bold text-primary">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  )
}