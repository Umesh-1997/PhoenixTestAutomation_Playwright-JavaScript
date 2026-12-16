const fs = require('fs');
const path = require('path');

const jobIdFile = path.join(__dirname, '..', 'test-results', 'job-id.json');

function saveJobId(jobId) {
  if (!/^JOB_\d+$/.test(jobId)) {
    throw new Error(`Cannot save an invalid JOB_ID: ${jobId}`);
  }

  fs.mkdirSync(path.dirname(jobIdFile), { recursive: true });
  fs.writeFileSync(jobIdFile, JSON.stringify({ jobId }), 'utf8');
}

function loadJobId() {
  if (!fs.existsSync(jobIdFile)) {
    throw new Error('JOB_ID is unavailable. Run the sign-in-as-fd.spec.js project first.');
  }

  const { jobId } = JSON.parse(fs.readFileSync(jobIdFile, 'utf8'));
  if (typeof jobId !== 'string' || !/^JOB_\d+$/.test(jobId)) {
    throw new Error(`The shared JOB_ID file contains an invalid value: ${jobId}`);
  }

  return jobId;
}

module.exports = { loadJobId, saveJobId };
