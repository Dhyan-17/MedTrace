require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const dns = require('dns');

// Prioritize IPv4 lookup to bypass potential IPv6 connectivity hang
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

// Configure custom DNS servers if specified to resolve SRV/URI records properly
if (process.env.MONGO_DNS_SERVERS) {
  try {
    dns.setServers(process.env.MONGO_DNS_SERVERS.split(',').map(s => s.trim()));
  } catch (err) {
    console.error('Warning: Failed to set custom DNS servers:', err.message);
  }
}

const { sanitizeString } = require('./utils/errorSanitizer');
const mongoose = require('mongoose');
const app = require('./app');
const { startSemesterUnlockJob } = require('./jobs/semesterUnlockCron');

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('FATAL: MONGO_URI environment variable is not set. Please configure backend/.env');
  process.exit(1);
}

async function start() {
  try {
    await mongoose.connect(MONGO_URI, {
      tlsAllowInvalidCertificates: true,
      family: 4
    });
    console.log('✅ MongoDB connected');

    // Start scheduled jobs
    startSemesterUnlockJob();

    app.listen(PORT, () => {
      console.log(`✅ Backend running on http://localhost:${PORT}`);
      console.log(`   Student API: http://localhost:${PORT}/api`);
      console.log(`   Admin API:   http://localhost:${PORT}/api/admin`);
    });
  } catch (err) {
    console.error('FATAL: Failed to start server:', sanitizeString(err.message));
    process.exit(1);
  }
}

start();
