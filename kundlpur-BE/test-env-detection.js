// Test environment detection
const os = require('os');
const config = require('./src/config/config');

console.log('=== Environment Detection Test ===');
console.log('Hostname:', os.hostname());
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('config.env:', config.env);

// Simulate the new detection logic
const hostname = os.hostname().toLowerCase();
const isLocalhost = hostname.includes('localhost') ||
                   hostname.includes('127.0.0.1') ||
                   hostname.includes('.local') ||
                   process.env.NODE_ENV === 'development' ||
                   config.env === 'development' ||
                   hostname.includes('desktop') ||
                   hostname.includes('laptop');

// Production check - more reliable
const isProduction = process.env.NODE_ENV === 'production' ||
                    config.env === 'production' ||
                    hostname.includes('techjainsupport') ||
                    hostname.includes('kundalpur');

const finalIsLocalhost = !isProduction;

console.log('isLocalhost (old logic):', hostname.includes('laptop') || hostname.includes('desktop') || hostname.includes('pc') || !hostname.includes('kundalpur'));
console.log('finalIsLocalhost (new logic):', finalIsLocalhost);
console.log('Should be production mode?', !finalIsLocalhost);
