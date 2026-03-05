import React from 'react';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';

const COLUMN_TITLES = {
  'to-do': 'To Do',
  'in-progress': 'In Progress',
  review: 'Review',
  tags: '',
  completed: 'Completed',
};

const PieArcLabelChart = ({ tasks = [] }) => {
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

  const data = Object.entries(statusCounts)
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({
      label: COLUMN_TITLES[status],
      value: count,
    }));

  return (
    <PieChart
      series={[
        {
          data,
          arcLabel: (item) => `${item.label}: ${item.value}`,
          arcLabelMinAngle: 30,
          arcLabelRadius: '65%',
        },
      ]}
      width={300}
      height={300}
      sx={{
        [`& .${pieArcLabelClasses.root}`]: {
          fontWeight: 'bold',
          fill: '#000',
        },
      }}
    />
  );
};

export default PieArcLabelChart;