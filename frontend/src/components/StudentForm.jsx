import React, { useEffect, useRef, useState } from 'react';
import {
  User,
  Mail,
  Phone,
  BookOpen,
  MapPin,
  ShieldCheck,
  Upload,
  Trash2,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Calendar,
} from 'lucide-react';
import {
  COURSES,
  DEPARTMENTS,
  GENDERS,
  SEMESTERS,
  STATUSES,
  YEARS_OF_STUDY,
  getPhotoUrl,
  toDateInputValue,
} from '../services/constants';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\+?\d{10,15}$/;
const PINCODE_REGEX = /^[A-Za-z0-9\s-]{4,10}$/;

const buildInitialForm = (initialData, defaultStudentId) => ({
  studentId: initialData?.studentId || defaultStudentId || '',
  fullName: initialData?.fullName || '',
  dateOfBirth: toDateInputValue(initialData?.dateOfBirth),
  gender: initialData?.gender || '',
  email: initialData?.email || '',
  mobileNumber: initialData?.mobileNumber || '',
  department: initialData?.department || '',
  course: initialData?.course || '',
  yearOfStudy: initialData?.yearOfStudy || '',
  academicSemester: initialData?.academicSemester || '',
  registerNumber: initialData?.registerNumber || '',
  address: initialData?.address || '',
  city: initialData?.city || '',
  state: initialData?.state || '',
  pincode: initialData?.pincode || '',
  parentName: initialData?.parentName || '',
  parentContactNumber: initialData?.parentContactNumber || '',
  admissionDate: toDateInputValue(initialData?.admissionDate) || new Date().toISOString().split('T')[0],
  cgpa: initialData?.cgpa ?? '7.5',
  activeBacklogs: initialData?.activeBacklogs ?? '0',
  status: initialData?.status || 'Active',
  password: '',
  confirmPassword: '',
});

const calculateAge = (dob) => {
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age -= 1;
  return age;
};

export default function StudentForm({
  mode = 'create',
  initialData = null,
  generatedId = '',
  onRefreshId,
  onSubmit,
  submitting = false,
  serverErrors = {},
  onCancel,
  includePassword = false,
  submitLabel = '',
}) {
  const [form, setForm] = useState(() => buildInitialForm(initialData, generatedId));
  const [errors, setErrors] = useState({});
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(() => getPhotoUrl(initialData?.profilePhoto));
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (mode === 'create' && generatedId) {
      setForm((prev) => ({ ...prev, studentId: generatedId }));
    }
  }, [generatedId, mode]);

  useEffect(() => {
    if (initialData && mode === 'edit') {
      setForm(buildInitialForm(initialData, initialData.studentId));
      setPhotoPreview(getPhotoUrl(initialData.profilePhoto));
      setPhotoFile(null);
      setRemovePhoto(false);
    }
  }, [initialData, mode]);

  useEffect(() => {
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...serverErrors }));
    }
  }, [serverErrors]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: 'Only JPG, PNG, or WEBP images are supported',
      }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        profilePhoto: 'Profile photo must be smaller than 5MB',
      }));
      return;
    }

    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.profilePhoto;
      return next;
    });
  };

  const handleClearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview('');
    setRemovePhoto(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const validate = () => {
    const nextErrors = {};
    const requiredList = [
      ['fullName', 'Full name is required'],
      ['dateOfBirth', 'Date of birth is required'],
      ['gender', 'Please select gender'],
      ['email', 'Email address is required'],
      ['mobileNumber', 'Mobile number is required'],
      ['department', 'Please select a department'],
      ['course', 'Please select a course'],
      ['yearOfStudy', 'Please select year of study'],
      ['academicSemester', 'Please select academic semester'],
      ['registerNumber', 'Register number is required'],
      ['address', 'Residential address is required'],
      ['city', 'City is required'],
      ['state', 'State is required'],
      ['pincode', 'Pincode is required'],
      ['parentName', 'Parent/Guardian name is required'],
      ['parentContactNumber', 'Parent contact number is required'],
      ['admissionDate', 'Admission date is required'],
    ];

    requiredList.forEach(([field, msg]) => {
      if (!form[field] || String(form[field]).trim() === '') {
        nextErrors[field] = msg;
      }
    });

    if (form.fullName && form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters';
    }

    if (form.email && !EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address (e.g. name@domain.com)';
    }

    const cleanMobile = form.mobileNumber.replace(/[\s()-]/g, '');
    if (form.mobileNumber && !PHONE_REGEX.test(cleanMobile)) {
      nextErrors.mobileNumber = 'Enter a valid 10 to 15 digit mobile number';
    }

    const cleanParentPhone = form.parentContactNumber.replace(/[\s()-]/g, '');
    if (form.parentContactNumber && !PHONE_REGEX.test(cleanParentPhone)) {
      nextErrors.parentContactNumber = 'Enter a valid 10 to 15 digit contact number';
    }

    if (form.registerNumber && form.registerNumber.trim().length < 3) {
      nextErrors.registerNumber = 'Register number must be at least 3 characters';
    }

    if (form.pincode && !PINCODE_REGEX.test(form.pincode.trim())) {
      nextErrors.pincode = 'Enter a valid pincode (4-10 characters)';
    }

    let parsedDob = null;
    if (form.dateOfBirth) {
      parsedDob = new Date(form.dateOfBirth);
      const now = new Date();
      if (Number.isNaN(parsedDob.getTime())) {
        nextErrors.dateOfBirth = 'Invalid date of birth';
      } else if (parsedDob > now) {
        nextErrors.dateOfBirth = 'Date of birth cannot be in the future';
      } else {
        const age = calculateAge(parsedDob);
        if (age < 15 || age > 100) {
          nextErrors.dateOfBirth = 'Student age must be between 15 and 100 years';
        }
      }
    }

    if (form.admissionDate) {
      const parsedAdmission = new Date(form.admissionDate);
      const maxFuture = new Date();
      maxFuture.setDate(maxFuture.getDate() + 30);
      if (Number.isNaN(parsedAdmission.getTime())) {
        nextErrors.admissionDate = 'Invalid admission date';
      } else if (parsedAdmission > maxFuture) {
        nextErrors.admissionDate = 'Admission date cannot exceed 30 days from today';
      } else if (parsedDob && !Number.isNaN(parsedDob.getTime()) && parsedAdmission <= parsedDob) {
        nextErrors.admissionDate = 'Admission date must be after date of birth';
      }
    }

    if (includePassword) {
      if (!form.password || form.password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters';
      }
      if (form.confirmPassword !== form.password) {
        nextErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      mobileNumber: form.mobileNumber.replace(/[\s()-]/g, ''),
      parentContactNumber: form.parentContactNumber.replace(/[\s()-]/g, ''),
      registerNumber: form.registerNumber.trim().toUpperCase(),
      email: form.email.trim().toLowerCase(),
      profilePhotoFile: photoFile,
      removePhoto: removePhoto ? 'true' : 'false',
    };

    await onSubmit(payload);
  };

  const handleReset = () => {
    setForm(buildInitialForm(initialData, generatedId));
    setErrors({});
    setPhotoFile(null);
    setPhotoPreview(getPhotoUrl(initialData?.profilePhoto));
    setRemovePhoto(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const inputClass = (name) => `input-field ${errors[name] ? 'input-field-error' : ''}`;

  const renderError = (name) =>
    errors[name] ? (
      <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{errors[name]}</p>
    ) : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Top Banner: Auto-Generated Student ID & Profile Photo */}
      <div className="glass-card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="relative group">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile preview"
                  className="h-24 w-24 rounded-2xl object-cover ring-4 ring-crimson-500/20 shadow-lg"
                />
              ) : (
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-crimson-500/35 bg-crimson-500/5 text-crimson-600 dark:text-crimson-300">
                  <Upload className="h-6 w-6" />
                  <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider">Photo</span>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Student Profile Photo
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Upload a clear portrait photo (JPG, PNG, or WEBP • Max 5MB)
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="profilePhotoInput"
                />
                <label
                  htmlFor="profilePhotoInput"
                  className="btn-secondary cursor-pointer !py-2 !px-3.5 text-xs"
                >
                  <Upload className="h-3.5 w-3.5 text-crimson-600 dark:text-crimson-400" />
                  {photoPreview ? 'Change Photo' : 'Upload Photo'}
                </label>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={handleClearPhoto}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>
              {renderError('profilePhoto')}
            </div>
          </div>

          <div className="rounded-2xl border border-crimson-500/25 bg-gradient-to-br from-obsidian-900 to-rose-950 p-4 text-white shadow-lg md:min-w-[260px]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-crimson-300">
                <Sparkles className="h-3.5 w-3.5" />
                {mode === 'create' ? 'Auto-Generated Student ID' : 'Student Identifier'}
              </span>
              {mode === 'create' && onRefreshId && (
                <button
                  type="button"
                  onClick={onRefreshId}
                  title="Regenerate ID"
                  className="rounded-lg p-1 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <input
              type="text"
              name="studentId"
              value={form.studentId}
              readOnly
              className="mt-1.5 w-full bg-transparent font-mono text-xl font-bold tracking-wider text-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-slate-400">
              Assigned automatically upon registration
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Personal Information */}
      <div className="glass-card p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-500/15 text-crimson-600 dark:text-crimson-400">
            <User className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Personal Information</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Core identity and demographic details
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="e.g. Aarav Sharma"
              className={inputClass('fullName')}
            />
            {renderError('fullName')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Gender <span className="text-rose-500">*</span>
            </label>
            <select name="gender" value={form.gender} onChange={handleChange} className={inputClass('gender')}>
              <option value="">Select gender</option>
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            {renderError('gender')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Date of Birth <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                name="dateOfBirth"
                value={form.dateOfBirth}
                onChange={handleChange}
                className={inputClass('dateOfBirth')}
              />
            </div>
            {renderError('dateOfBirth')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Admission Date <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                name="admissionDate"
                value={form.admissionDate}
                onChange={handleChange}
                className={inputClass('admissionDate')}
              />
            </div>
            {renderError('admissionDate')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Enrollment Status
            </label>
            <select name="status" value={form.status} onChange={handleChange} className={inputClass('status')}>
              {STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Academic Details */}
      <div className="glass-card p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">Academic Details</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Program enrollment, department, and institutional registration number
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Register Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="registerNumber"
              value={form.registerNumber}
              onChange={handleChange}
              placeholder="e.g. REG2026CS001"
              className={`${inputClass('registerNumber')} font-mono uppercase`}
            />
            {renderError('registerNumber')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Department <span className="text-rose-500">*</span>
            </label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              className={inputClass('department')}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {renderError('department')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Course <span className="text-rose-500">*</span>
            </label>
            <select name="course" value={form.course} onChange={handleChange} className={inputClass('course')}>
              <option value="">Select course</option>
              {COURSES.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
            {renderError('course')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Year of Study <span className="text-rose-500">*</span>
            </label>
            <select
              name="yearOfStudy"
              value={form.yearOfStudy}
              onChange={handleChange}
              className={inputClass('yearOfStudy')}
            >
              <option value="">Select year</option>
              {YEARS_OF_STUDY.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            {renderError('yearOfStudy')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Academic Semester <span className="text-rose-500">*</span>
            </label>
            <select
              name="academicSemester"
              value={form.academicSemester}
              onChange={handleChange}
              className={inputClass('academicSemester')}
            >
              <option value="">Select semester</option>
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
            {renderError('academicSemester')}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                CGPA (0–10)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                value={form.cgpa}
                onChange={handleChange}
                className={inputClass('cgpa')}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Backlogs
              </label>
              <input
                type="number"
                min="0"
                max="20"
                name="activeBacklogs"
                value={form.activeBacklogs}
                onChange={handleChange}
                className={inputClass('activeBacklogs')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Contact & Address */}
      <div className="glass-card p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
            <MapPin className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Contact &amp; Residential Address
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Communication channels and home address
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="student@university.edu"
                className={`${inputClass('email')} pl-10`}
              />
            </div>
            {renderError('email')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                name="mobileNumber"
                value={form.mobileNumber}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className={`${inputClass('mobileNumber')} pl-10`}
              />
            </div>
            {renderError('mobileNumber')}
          </div>

          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Street, Apartment, Locality"
              className={inputClass('address')}
            />
            {renderError('address')}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 md:col-span-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Bengaluru"
                className={inputClass('city')}
              />
              {renderError('city')}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                State <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="e.g. Karnataka"
                className={inputClass('state')}
              />
              {renderError('state')}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Pincode <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                placeholder="e.g. 560001"
                className={inputClass('pincode')}
              />
              {renderError('pincode')}
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Parent / Guardian Information */}
      <div className="glass-card p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-white/10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
              Parent / Guardian Information
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Emergency and primary guardian contact details
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Parent / Guardian Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              name="parentName"
              value={form.parentName}
              onChange={handleChange}
              placeholder="e.g. Rajesh Sharma"
              className={inputClass('parentName')}
            />
            {renderError('parentName')}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Parent Contact Number <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                name="parentContactNumber"
                value={form.parentContactNumber}
                onChange={handleChange}
                placeholder="e.g. 9876501234"
                className={`${inputClass('parentContactNumber')} pl-10`}
              />
            </div>
            {renderError('parentContactNumber')}
          </div>
        </div>
      </div>

      {/* Section 5: Account Security (When creating login account) */}
      {includePassword && (
        <div className="glass-card p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-slate-100 pb-3.5 dark:border-white/10">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-crimson-500/15 text-crimson-600 dark:text-crimson-400">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-obsidian-900 dark:text-white">
                Account Credentials
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Set a password to sign in to CAMPUSFLOW using your Email, Student ID, or Register Number
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
                className={inputClass('password')}
              />
              {renderError('password')}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                className={inputClass('confirmPassword')}
              />
              {renderError('confirmPassword')}
            </div>
          </div>
        </div>
      )}

      {/* Form Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
        )}
        <button type="button" onClick={handleReset} disabled={submitting} className="btn-secondary">
          <RotateCcw className="h-4 w-4" />
          Reset Form
        </button>
        <button type="submit" disabled={submitting} className="btn-primary min-w-[170px]">
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              {mode === 'create' ? 'Creating Account...' : 'Saving Changes...'}
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {submitLabel || (mode === 'create' ? 'Submit Registration' : 'Update Student')}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
