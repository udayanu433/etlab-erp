/**
 * PDF Export Utilities for ETLab
 * Uses browser print with CSS @media print styles for PDF generation
 */

/**
 * Export current page as PDF via browser print dialog
 * @param {string} filename - Name for the PDF file
 * @param {Object} options - Export options
 */
export function exportToPDF(filename = 'etlab-report', options = {}) {
  const {
    title = '',
    subtitle = '',
    showHeader = true,
    printCallback = null,
  } = options;

  // Add print header if needed
  if (showHeader) {
    const printHeader = document.getElementById('print-header');
    if (printHeader) {
      printHeader.style.display = 'block';
      if (title) printHeader.querySelector('h1').textContent = title;
      if (subtitle) printHeader.querySelector('p').textContent = subtitle;
    }
  }

  // Execute callback before printing (e.g., expand all rows)
  if (printCallback) printCallback();

  // Trigger print
  window.print();

  // Hide print header after printing
  if (showHeader) {
    const printHeader = document.getElementById('print-header');
    if (printHeader) printHeader.style.display = 'none';
  }
}

/**
 * Export attendance data as CSV
 */
export function exportAttendanceCSV(attendanceData) {
  const headers = ['Course Code', 'Course Name', 'Present', 'Total', 'Percentage'];
  const rows = attendanceData.map(a => [
    a.courseCode,
    a.courseName,
    a.present,
    a.total,
    `${a.percentage}%`,
  ]);

  downloadCSV([headers, ...rows], 'attendance-report.csv');
}

/**
 * Export results data as CSV
 */
export function exportResultsCSV(resultsData) {
  const headers = ['Course Code', 'Course Name', 'IA1', 'IA2', 'IA3', 'Total', 'Grade'];
  const rows = resultsData.map(r => [
    r.courseCode,
    r.courseName,
    r.exams?.['Series 1']?.obtained || '-',
    r.exams?.['Series 2']?.obtained || '-',
    r.exams?.['Assignment 1']?.obtained || '-',
    r.total || '-',
    r.grade || '-',
  ]);

  downloadCSV([headers, ...rows], 'results-report.csv');
}

/**
 * Export timetable data as CSV
 */
export function exportTimetableCSV(timetableData, days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']) {
  const headers = ['Period', ...days];
  const rows = [];

  for (let slot = 1; slot <= 6; slot++) {
    const row = [String(slot)];
    days.forEach((_, dayIndex) => {
      const cell = timetableData?.[dayIndex + 1]?.[slot];
      row.push(cell ? `${cell.courseCode} - ${cell.facultyName}` : '-');
    });
    rows.push(row);
  }

  downloadCSV([headers, ...rows], 'timetable.csv');
}

/**
 * Export generic table data as CSV
 */
export function exportGenericCSV(headers, rows, filename = 'export.csv') {
  downloadCSV([headers, ...rows], filename);
}

/**
 * Download CSV content as file
 */
function downloadCSV(data, filename) {
  const csvContent = data
    .map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * Export attendance data as PDF (using print styles)
 */
export function exportAttendancePDF(attendanceData, studentInfo = {}) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Attendance Report</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        h1 { font-size: 18px; margin: 0; text-align: center; }
        h2 { font-size: 14px; color: #666; text-align: center; margin: 4px 0 0; }
        .info { font-size: 12px; color: #888; text-align: center; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th { background: #f0f0f0; border: 1px solid #ccc; padding: 8px; text-align: left; font-size: 12px; }
        td { border: 1px solid #ccc; padding: 6px 8px; font-size: 12px; }
        .green { color: green; font-weight: bold; }
        .red { color: red; font-weight: bold; }
        .yellow { color: #cc9900; font-weight: bold; }
        .footer { margin-top: 20px; font-size: 10px; color: #999; text-align: center; border-top: 1px solid #ddd; padding-top: 10px; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <h1>Govt. Engineering College, Sreekrishnapuram</h1>
      <h2>Attendance Report</h2>
      <div class="info">
        ${studentInfo.name || 'Student'} | Roll: ${studentInfo.rollNumber || '-'} | 
        Dept: ${studentInfo.department || '-'} | Semester: ${studentInfo.semester || '-'}
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Course Code</th>
            <th>Course Name</th>
            <th>Present</th>
            <th>Total</th>
            <th>Percentage</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${attendanceData.map((a, i) => {
            const pct = a.percentage || Math.round((a.present / a.total) * 100);
            const cls = pct >= 85 ? 'green' : pct >= 75 ? 'yellow' : 'red';
            return `<tr>
              <td>${i + 1}</td>
              <td><strong>${a.courseCode}</strong></td>
              <td>${a.courseName}</td>
              <td>${a.present}</td>
              <td>${a.total}</td>
              <td class="${cls}">${pct}%</td>
              <td class="${cls}">${pct >= 75 ? 'Satisfactory' : 'Deficient'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
      <div class="footer">
        Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })} | 
        ETLab ERP v1.0
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
}

/**
 * Export timetable as PDF
 */
export function exportTimetablePDF(timetableData, studentInfo = {}) {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const TIME_SLOTS = ['9:00-9:50', '9:50-10:40', '10:50-11:40', '11:40-12:30', '2:00-2:50', '2:50-3:40'];

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Timetable</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; color: #333; }
        h1 { font-size: 18px; margin: 0; text-align: center; }
        h2 { font-size: 14px; color: #666; text-align: center; margin: 4px 0 0; }
        .info { font-size: 12px; color: #888; text-align: center; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #3c8dbc; color: white; border: 1px solid #ddd; padding: 8px; font-size: 12px; text-align: center; }
        td { border: 1px solid #ddd; padding: 6px; font-size: 11px; text-align: center; vertical-align: top; height: 60px; }
        .course-code { font-weight: bold; color: #3c8dbc; font-size: 12px; }
        .faculty { color: #888; font-size: 9px; font-style: italic; }
        .room { color: #aaa; font-size: 9px; }
        .footer { margin-top: 20px; font-size: 10px; color: #999; text-align: center; border-top: 1px solid #ddd; padding-top: 10px; }
        @media print { body { padding: 0; } }
      </style>
    </head>
    <body>
      <h1>Govt. Engineering College, Sreekrishnapuram</h1>
      <h2>Weekly Timetable</h2>
      <div class="info">${studentInfo.name || 'Student'} | Semester ${studentInfo.semester || '5'} | 2026-27</div>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            ${DAYS.map(d => `<th>${d}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${TIME_SLOTS.map((slot, si) => `
            <tr>
              <td style="background:#f9f9f9;font-weight:600;font-size:10px;width:100px;">${slot}</td>
              ${DAYS.map((_, di) => {
                const cell = timetableData?.[di + 1]?.[si + 1];
                return cell
                  ? `<td><div class="course-code">${cell.courseCode}</div><div style="font-size:10px;">${cell.courseName || ''}</div><div class="faculty">${cell.facultyName}</div><div class="room">${cell.room || ''}</div></td>`
                  : '<td style="color:#ddd;">-</td>';
              }).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
      <div class="footer">
        Generated on ${new Date().toLocaleDateString('en-IN')} | ETLab ERP v1.0
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
}
