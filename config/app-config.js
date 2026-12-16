const baseURL = process.env.BASE_URL || 'http://phoenix.techwithjatin.com';
const signInURL = new URL('/sign-in', baseURL).toString();

const requiredEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const passwordFor = (role) => {
  const password = process.env[`PHOENIX_${role}_PASSWORD`] || process.env.PHOENIX_PASSWORD;
  if (!password) {
    throw new Error(`Set PHOENIX_${role}_PASSWORD or PHOENIX_PASSWORD`);
  }
  return password;
};

const users = {
  frontDesk: {
    username: requiredEnv('PHOENIX_FD_USERNAME'),
    password: passwordFor('FD'),
  },
  supervisor: {
    username: requiredEnv('PHOENIX_SUP_USERNAME'),
    password: passwordFor('SUP'),
  },
  engineer: {
    username: requiredEnv('PHOENIX_ENG_USERNAME'),
    password: passwordFor('ENG'),
  },
  qualityControl: {
    username: requiredEnv('PHOENIX_QC_USERNAME'),
    password: passwordFor('QC'),
  },
};

module.exports = { baseURL, signInURL, users };
