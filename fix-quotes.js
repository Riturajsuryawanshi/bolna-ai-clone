const fs = require('fs');

// Fix CallLogs.js
const callLogsPath = './frontend/src/pages/CallLogs.js';
let callLogsContent = fs.readFileSync(callLogsPath, 'utf8');

// Replace all escaped quotes with normal quotes
callLogsContent = callLogsContent.replace(/className=\\\"/g, 'className="');
callLogsContent = callLogsContent.replace(/\\\"/g, '"');

fs.writeFileSync(callLogsPath, callLogsContent);

console.log('Fixed CallLogs.js quotes');