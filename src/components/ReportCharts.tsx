import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface ReportChartsProps {
  correct: number;
  incorrect: number;
  unanswered: number;
  totalTime: number;
  averageTimePerQuestion: number;
}

const COLORS = {
  correct: '#10B981',
  incorrect: '#EF4444',
  unanswered: '#9CA3AF',
  primary: '#673AB7',
};

const ReportCharts = ({
  correct,
  incorrect,
  unanswered,
  totalTime,
  averageTimePerQuestion,
}: ReportChartsProps) => {
  const pieData = [
    { name: 'Correct', value: correct, color: COLORS.correct },
    { name: 'Incorrect', value: incorrect, color: COLORS.incorrect },
    { name: 'Unanswered', value: unanswered, color: COLORS.unanswered },
  ].filter((item) => item.value > 0);

  const performanceData = [
    {
      name: 'Performance',
      Correct: correct,
      Incorrect: incorrect,
      Unanswered: unanswered,
    },
  ];

  const timeData = [
    {
      name: 'Time Stats',
      'Total Time (min)': Math.floor(totalTime / 60),
      'Avg Time/Q (sec)': Math.floor(averageTimePerQuestion),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Score Distribution Pie Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Score Distribution
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) =>
                `${name}: ${(percent * 100).toFixed(0)}%`
              }
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Performance Bar Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Question Analysis
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Correct" fill={COLORS.correct} />
            <Bar dataKey="Incorrect" fill={COLORS.incorrect} />
            <Bar dataKey="Unanswered" fill={COLORS.unanswered} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Time Analysis */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Time Analysis
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={timeData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="Total Time (min)" fill={COLORS.primary} />
            <Bar dataKey="Avg Time/Q (sec)" fill={COLORS.primary} opacity={0.6} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ReportCharts;

