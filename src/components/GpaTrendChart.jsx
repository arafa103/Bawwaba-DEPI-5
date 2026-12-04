import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { calculateTermGpa } from '../utils/gpa';

function GpaTrendChart({ results = [] }) {
  const terms = [...new Set(results.map((r) => r.term).filter(Boolean))];

  const chartData = terms.map((term) => {
      try {
        const gpa = Number(calculateTermGpa(results, term));
        if (Number.isNaN(gpa)) return null;
        return { term, gpa: Number(gpa.toFixed(2)) };
      } catch {
        return null;
      }
    }).filter(Boolean);

  if (chartData.length === 0) {
    return (
      <div
        className="rounded-3 border border-card bg-page d-flex justify-content-center align-items-center p-5"
        style={{ height: '220px' }}
      >
        <span className="muted-color">No term GPA history available yet.</span>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '240px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 10, right: 25, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="term" padding={{ left: 20, right: 20 }} />
          <YAxis domain={[0, 4]} ticks={[0, 1, 2, 3, 4]} />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="gpa"
            name="Term GPA"
            stroke="#1d4ed8"
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default GpaTrendChart;