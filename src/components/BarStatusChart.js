import React from 'react';
import { BarChart } from '@mui/x-charts/BarChart';

const COLUMN_TITLES = {
  'to-do': 'To Do',
  'in-progress': 'In Progress',
  review: 'Review',
  tags: '',
  completed: 'Completed',
};

const BarStatusChart = ({ tasks = [] }) => {
  const statusCounts = {
    'to-do': 0,
    'in-progress': 0,
    review: 0,
    completed: 0,
  };

  tasks.forEach((task) => {
    if (statusCounts.hasOwnProperty(task.status)) {
      statusCounts[task.status]++;
    }
  });

  const dataset = Object.entries(statusCounts).map(([status, count]) => ({
    status: COLUMN_TITLES[status],
    count,
  }));

  return (
    <BarChart
      dataset={dataset}
      xAxis={[{ scaleType: 'band', dataKey: 'status' }]}
      series={[{ dataKey: 'count', label: 'Tasks' }]}
      height={300}
      width={400}
    />
  );
};

export default BarStatusChart;