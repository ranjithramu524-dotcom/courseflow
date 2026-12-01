export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Artificial Intelligence & Data Science',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Business Administration',
];

export const COURSES = [
  'B.Tech',
  'B.E.',
  'B.Sc',
  'BCA',
  'M.Tech',
  'M.Sc',
  'MCA',
  'MBA',
];

export const YEARS_OF_STUDY = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export const SEMESTERS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export const GENDERS = ['Male', 'Female', 'Other'];

export const STATUSES = ['Active', 'Inactive'];

export const getPhotoUrl = (profilePhoto) => {
  if (!profilePhoto) return '';
  if (profilePhoto.startsWith('http://') || profilePhoto.startsWith('https://') || profilePhoto.startsWith('data:')) {
    return profilePhoto;
  }
  const base = import.meta.env.VITE_UPLOADS_BASE_URL || '';
  return `${base}${profilePhoto.startsWith('/') ? '' : '/'}${profilePhoto}`;
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};
