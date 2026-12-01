import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { useTheme } from '../context/ThemeContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend
);

const PALETTE = [
  '#dc143c',
  '#9f1239',
  '#e11d48',
  '#b91c1c',
  '#fb7185',
  '#881337',
  '#f43f5e',
  '#be123c',
];

export function MonthlyTrendChart({ data = [] }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(159,18,57,0.08)';
  const tickColor = isDark ? '#fda4af' : '#64748b';

  const chartData = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Registrations',
        data: data.map((d) => d.count),
        borderColor: '#dc143c',
        backgroundColor: isDark ? 'rgba(220, 20, 60, 0.24)' : 'rgba(220, 20, 60, 0.14)',
        borderWidth: 3,
        pointBackgroundColor: '#dc143c',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.38,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#19060c' : '#280b14',
        titleColor: '#ffffff',
        bodyColor: '#ffe4e6',
        padding: 10,
        cornerRadius: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: tickColor, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: tickColor, precision: 0, font: { size: 11 } },
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

export function DepartmentBarChart({ data = [] }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(159,18,57,0.08)';
  const tickColor = isDark ? '#fda4af' : '#64748b';

  const chartData = {
    labels: data.map((d) =>
      d.department.length > 18 ? `${d.department.slice(0, 16)}…` : d.department
    ),
    datasets: [
      {
        label: 'Total Students',
        data: data.map((d) => d.count),
        backgroundColor: data.map((_, idx) => PALETTE[idx % PALETTE.length]),
        borderRadius: 8,
        maxBarThickness: 38,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#19060c' : '#280b14',
        padding: 10,
        cornerRadius: 10,
        callbacks: {
          title: (items) => {
            const idx = items[0]?.dataIndex ?? 0;
            return data[idx]?.department || '';
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: tickColor, font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { color: tickColor, precision: 0, font: { size: 11 } },
      },
    },
  };

  return <Bar data={chartData} options={options} />;
}

export function GenderDoughnutChart({ genderStats = { Male: 0, Female: 0, Other: 0 } }) {
  const { isDark } = useTheme();

  const chartData = {
    labels: ['Male', 'Female', 'Other'],
    datasets: [
      {
        data: [genderStats.Male || 0, genderStats.Female || 0, genderStats.Other || 0],
        backgroundColor: ['#dc143c', '#9f1239', '#fb7185'],
        borderColor: isDark ? '#280b14' : '#ffffff',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: isDark ? '#ffe4e6' : '#334155',
          usePointStyle: true,
          padding: 16,
          font: { size: 12, weight: '600' },
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#19060c' : '#280b14',
        padding: 10,
        cornerRadius: 10,
      },
    },
  };

  return <Doughnut data={chartData} options={options} />;
}

export function YearDistributionChart({ data = [] }) {
  const { isDark } = useTheme();
  const gridColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(159,18,57,0.08)';
  const tickColor = isDark ? '#fda4af' : '#64748b';

  const chartData = {
    labels: data.map((d) => d.year),
    datasets: [
      {
        label: 'Students',
        data: data.map((d) => d.count),
        backgroundColor: 'rgba(220, 20, 60, 0.88)',
        borderRadius: 8,
        maxBarThickness: 42,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: tickColor } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: tickColor, precision: 0 } },
    },
  };

  return <Bar data={chartData} options={options} />;
}
