const path = require('path');
const ExcelJS = require('exceljs');

const workbookPath = path.resolve(__dirname, '..', 'test-data', 'CreateJob.xlsx');
const requiredColumns = [
  'OEM',
  'Product Name',
  'Model Name',
  'IMEI Number1',
  'Date of purchase',
  'Warranty Status',
  'Platform',
  'Date of Execution',
];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatExecutionDate(date, status) {
  const day = date.getDate();
  const dayRemainder = day % 100;
  const ordinal = dayRemainder >= 11 && dayRemainder <= 13
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] || 'th');
  const time = [
    String(date.getHours()).padStart(2, '0'),
    String(date.getMinutes()).padStart(2, '0'),
    String(date.getSeconds()).padStart(2, '0'),
  ].join(':');

  return `${day}${ordinal}${monthNames[date.getMonth()]}${date.getFullYear()}_${time}_${status}`;
}

async function appendExecutionRecord(record, status, filePath = workbookPath) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error(`No worksheet found in ${filePath}.`);
  }

  const headers = worksheet.getRow(1).values.slice(1).map(value => String(value || '').trim());
  const missingColumns = requiredColumns.filter(column => !headers.includes(column));
  if (missingColumns.length > 0) {
    throw new Error(`Workbook is missing required columns: ${missingColumns.join(', ')}.`);
  }

  const rowValues = headers.map(header => (
    header === 'Date of Execution'
      ? formatExecutionDate(new Date(), status)
      : record[header] || ''
  ));

  worksheet.addRow(rowValues);
  await workbook.xlsx.writeFile(filePath);
}

module.exports = { appendExecutionRecord, formatExecutionDate };
