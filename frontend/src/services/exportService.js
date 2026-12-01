import { jsPDF } from 'jspdf';
import { formatDate } from './constants';

const escapeCsv = (val) => {
  const str = String(val ?? '');
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const exportStudentsToCSV = (students, filenamePrefix = 'students_export') => {
  if (!students || students.length === 0) return false;

  const headers = [
    'Student ID',
    'Full Name',
    'Register Number',
    'Email',
    'Mobile Number',
    'Gender',
    'Date of Birth',
    'Department',
    'Course',
    'Year of Study',
    'Academic Semester',
    'Status',
    'Admission Date',
    'Address',
    'City',
    'State',
    'Pincode',
    'Parent/Guardian Name',
    'Parent Contact Number',
    'Registered At',
  ];

  const rows = students.map((s) => [
    s.studentId,
    s.fullName,
    s.registerNumber,
    s.email,
    s.mobileNumber,
    s.gender,
    formatDate(s.dateOfBirth),
    s.department,
    s.course,
    s.yearOfStudy,
    s.academicSemester,
    s.status,
    formatDate(s.admissionDate),
    s.address,
    s.city,
    s.state,
    s.pincode,
    s.parentName,
    s.parentContactNumber,
    formatDate(s.createdAt),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}_${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};

export const exportStudentProfileToPDF = (student, institutionName = 'CAMPUSFLOW Institute') => {
  if (!student) return;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Banner
  doc.setFillColor(25, 6, 12); // Obsidian Garnet
  doc.rect(0, 0, pageWidth, 105, 'F');

  doc.setFillColor(220, 20, 60); // Crimson Red
  doc.rect(0, 102, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(institutionName, 40, 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(253, 164, 175);
  doc.text('OFFICIAL STUDENT PROFILE RECORD', 40, 66);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(`ID: ${student.studentId}`, pageWidth - 40, 44, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text(`Status: ${student.status}`, pageWidth - 40, 66, { align: 'right' });

  // Student Title Card
  let y = 138;
  doc.setTextColor(25, 6, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(student.fullName, 40, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text(`${student.course} • ${student.department} • Reg No: ${student.registerNumber}`, 40, y + 20);

  y += 45;

  const drawSection = (title, items) => {
    doc.setFillColor(255, 241, 242);
    doc.roundedRect(40, y, pageWidth - 80, 26, 6, 6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(185, 28, 28);
    doc.text(title.toUpperCase(), 52, y + 17);
    y += 42;

    const colWidth = (pageWidth - 96) / 2;
    items.forEach(([label, value], index) => {
      const col = index % 2;
      const x = 48 + col * (colWidth + 16);
      if (col === 0 && index > 0) y += 36;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(label, x, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      const textVal = String(value || '—');
      doc.text(doc.splitTextToSize(textVal, colWidth - 8), x, y + 14);
    });
    y += 42;
  };

  drawSection('Personal & Academic Details', [
    ['Student ID', student.studentId],
    ['Register Number', student.registerNumber],
    ['Date of Birth', formatDate(student.dateOfBirth)],
    ['Gender', student.gender],
    ['Department', student.department],
    ['Course', student.course],
    ['Year of Study', student.yearOfStudy],
    ['Academic Semester', student.academicSemester],
    ['Admission Date', formatDate(student.admissionDate)],
    ['Registration Date', formatDate(student.createdAt)],
  ]);

  drawSection('Contact & Address Information', [
    ['Email Address', student.email],
    ['Mobile Number', student.mobileNumber],
    ['City / State', `${student.city}, ${student.state}`],
    ['Pincode', student.pincode],
    ['Residential Address', student.address],
  ]);

  drawSection('Parent / Guardian Information', [
    ['Guardian Name', student.parentName],
    ['Guardian Contact', student.parentContactNumber],
  ]);

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(40, 790, pageWidth - 40, 790);
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on ${new Date().toLocaleString()}`, 40, 808);
  doc.text('CAMPUSFLOW Student Registration & Management System', pageWidth - 40, 808, { align: 'right' });

  doc.save(`${student.studentId}_${student.fullName.replace(/\s+/g, '_')}.pdf`);
};

export const exportResumeToPDF = ({ student, portfolio, config, institutionName = 'CAMPUSFLOW Institute' }) => {
  if (!student) return;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const template = config?.template || 'Executive Crimson';

  const primaryRGB =
    template === 'Modern Minimal'
      ? [30, 41, 59]
      : template === 'Classic Academic'
      ? [127, 29, 29]
      : [220, 20, 60];

  // Header
  if (template === 'Executive Crimson') {
    doc.setFillColor(25, 6, 12);
    doc.rect(0, 0, pageWidth, 108, 'F');
    doc.setFillColor(220, 20, 60);
    doc.rect(0, 104, pageWidth, 4, 'F');
    doc.setTextColor(255, 255, 255);
  } else {
    doc.setDrawColor(...primaryRGB);
    doc.setLineWidth(2);
    doc.line(40, 98, pageWidth - 40, 98);
    doc.setTextColor(25, 6, 12);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(student.fullName, 40, 44);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(template === 'Executive Crimson' ? 253 : primaryRGB[0], template === 'Executive Crimson' ? 164 : primaryRGB[1], template === 'Executive Crimson' ? 175 : primaryRGB[2]);
  doc.text(config?.targetRole || `${student.course} • ${student.department}`, 40, 64);

  doc.setFontSize(9.5);
  if (template === 'Executive Crimson') doc.setTextColor(226, 232, 240);
  else doc.setTextColor(71, 85, 105);
  const contactLine = `${student.email}  |  ${student.mobileNumber}  |  ${student.city}, ${student.state}`;
  doc.text(contactLine, 40, 84);

  let y = 132;

  const ensureSpace = (needed = 60) => {
    if (y + needed > pageHeight - 45) {
      doc.addPage();
      y = 48;
    }
  };

  const drawHeading = (title) => {
    ensureSpace(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...primaryRGB);
    doc.text(title.toUpperCase(), 40, y);
    doc.setDrawColor(235, 220, 224);
    doc.setLineWidth(0.8);
    doc.line(40, y + 5, pageWidth - 40, y + 5);
    y += 22;
  };

  if (config?.summary) {
    drawHeading('Professional Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(config.summary, pageWidth - 80);
    doc.text(lines, 40, y);
    y += lines.length * 14 + 14;
  }

  drawHeading('Education');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`${student.course} in ${student.department}`, 40, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`${student.yearOfStudy} • ${student.academicSemester}`, pageWidth - 40, y, { align: 'right' });
  y += 15;
  doc.setTextColor(71, 85, 105);
  doc.text(
    `${institutionName}  |  Reg No: ${student.registerNumber}  |  CGPA: ${student.cgpa ?? 7.5}/10`,
    40,
    y
  );
  y += 24;

  if (portfolio?.skills?.length > 0) {
    drawHeading('Technical Skills');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const skillText = portfolio.skills.map((s) => `${s.name} (${s.level})`).join('  •  ');
    const lines = doc.splitTextToSize(skillText, pageWidth - 80);
    doc.text(lines, 40, y);
    y += lines.length * 14 + 14;
  }

  if (config?.experiences?.length > 0) {
    drawHeading('Experience & Internships');
    config.experiences.forEach((exp) => {
      ensureSpace(48);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`${exp.role} — ${exp.organization}`, 40, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      doc.text(exp.duration, pageWidth - 40, y, { align: 'right' });
      y += 14;
      if (exp.highlights) {
        doc.setTextColor(51, 65, 85);
        const lines = doc.splitTextToSize(exp.highlights, pageWidth - 80);
        doc.text(lines, 40, y);
        y += lines.length * 13 + 10;
      } else {
        y += 8;
      }
    });
  }

  if (config?.includeProjects !== false && portfolio?.projects?.length > 0) {
    drawHeading('Projects');
    portfolio.projects.forEach((proj) => {
      ensureSpace(50);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(proj.title, 40, y);
      if (proj.techStack?.length > 0) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...primaryRGB);
        doc.text(proj.techStack.join(', '), pageWidth - 40, y, { align: 'right' });
      }
      y += 14;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(proj.description, pageWidth - 80);
      doc.text(lines, 40, y);
      y += lines.length * 13 + 10;
    });
  }

  if (config?.includeCertificates !== false && portfolio?.certificates?.length > 0) {
    drawHeading('Certifications');
    portfolio.certificates.forEach((cert) => {
      ensureSpace(24);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(`• ${cert.title} — ${cert.issuer}`, 40, y);
      y += 16;
    });
    y += 8;
  }

  if (config?.includeAchievements !== false && portfolio?.achievements?.length > 0) {
    drawHeading('Achievements & Honors');
    portfolio.achievements.forEach((ach) => {
      ensureSpace(24);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      doc.text(`• ${ach.title} (${ach.category})`, 40, y);
      y += 16;
    });
  }

  doc.save(`${student.studentId}_${student.fullName.replace(/\s+/g, '_')}_Resume.pdf`);
};

export const exportEventCertificateToPDF = (cert, institutionName = 'CAMPUSFLOW Institute of Technology') => {
  if (!cert || !cert.student || !cert.event) return;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Outer Obsidian & Crimson Certificate Border
  doc.setFillColor(255, 250, 251);
  doc.rect(0, 0, w, h, 'F');

  doc.setDrawColor(25, 6, 12);
  doc.setLineWidth(14);
  doc.rect(20, 20, w - 40, h - 40);

  doc.setDrawColor(220, 20, 60);
  doc.setLineWidth(3);
  doc.rect(34, 34, w - 68, h - 68);

  // Header Crest Band
  doc.setFillColor(220, 20, 60);
  doc.rect(w / 2 - 140, 56, 280, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(institutionName.toUpperCase(), w / 2, 74, { align: 'center' });

  doc.setTextColor(25, 6, 12);
  doc.setFont('times', 'bold');
  doc.setFontSize(36);
  doc.text('CERTIFICATE OF ACHIEVEMENT', w / 2, 138, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(13);
  doc.setTextColor(100, 116, 139);
  doc.text('This certificate is proudly presented to', w / 2, 178, { align: 'center' });

  doc.setFont('times', 'bolditalic');
  doc.setFontSize(34);
  doc.setTextColor(185, 28, 28);
  doc.text(cert.student.fullName, w / 2, 228, { align: 'center' });

  doc.setDrawColor(220, 20, 60);
  doc.setLineWidth(1.2);
  doc.line(w / 2 - 170, 240, w / 2 + 170, 240);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `(${cert.student.studentId} • ${cert.student.course} - ${cert.student.department})`,
    w / 2,
    264,
    { align: 'center' }
  );

  doc.setFontSize(14);
  doc.setTextColor(25, 6, 12);
  const roleLabel = cert.role === 'Participant' ? 'actively participating' : `serving as ${cert.role}`;
  const bodyLines = doc.splitTextToSize(
    `for ${roleLabel} in "${cert.event.title}" (${cert.event.category}) held on ${formatDate(
      cert.event.eventDate
    )} at ${cert.event.venue}, organized by ${cert.event.organizer}.`,
    w - 180
  );
  doc.text(bodyLines, w / 2, 304, { align: 'center' });

  // Signatures & Verification Footer
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(1);
  doc.line(100, h - 105, 270, h - 105);
  doc.line(w - 270, h - 105, w - 100, h - 105);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(25, 6, 12);
  doc.text(cert.event.organizer, 185, h - 88, { align: 'center' });
  doc.text('Dean / Campus Director', w - 185, h - 88, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Event Organizer', 185, h - 74, { align: 'center' });
  doc.text(institutionName, w - 185, h - 74, { align: 'center' });

  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(185, 28, 28);
  doc.text(`Verify Code: ${cert.certificateCode}`, w / 2, h - 54, { align: 'center' });

  doc.save(`${cert.certificateCode}_${cert.student.fullName.replace(/\s+/g, '_')}.pdf`);
};
