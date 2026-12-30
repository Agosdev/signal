import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
const short = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
export default function Trend({
  days,
}: {
  days: { date: string; Comments: number; Negative: number }[];
}) {
  return (
    <section>
      <h2>Feedback over time</h2>
      <div className="legend">
        <span>All comments</span>
        <span>Negative</span>
      </div>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={days}
            margin={{ top: 12, right: 28, left: 0, bottom: 0 }}
            accessibilityLayer={false}
          >
            <CartesianGrid
              vertical={false}
              stroke="#e6eaf1"
              strokeDasharray="4 4"
            />
            <XAxis
              dataKey="date"
              tickFormatter={short}
              ticks={[0, 6, 12, 18, 24, 29].map((i) => days[i].date)}
              minTickGap={14}
              tickMargin={10}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              width={30}
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip labelFormatter={(v) => short(String(v))} />
            {["Comments", "Negative"].map((key, i) => (
              <Line
                key={key}
                dataKey={key}
                stroke={i ? "#b94a57" : "#3959c7"}
                strokeDasharray={i ? "6 4" : undefined}
                strokeWidth={2.3}
                dot={false}
                type="monotone"
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details>
        <summary>Daily counts</summary>
        <table aria-label="Daily feedback counts">
          <thead>
            <tr>
              <th>Date</th>
              <th>All</th>
              <th>Negative</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={d.date}>
                <td>{d.date}</td>
                <td>{d.Comments}</td>
                <td>{d.Negative}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
