const http = require('http');

function request(method, path, data) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`Status ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  try {
    console.log("1. Testing GET /api/classes...");
    const classes = await request('GET', '/api/classes');
    console.log("Current classes:", classes);

    console.log("\n2. Testing POST /api/classes...");
    const newClass = await request('POST', '/api/classes', { name: "Grupo de Elite Test" });
    console.log("Created class:", newClass);

    console.log("\n3. Testing DELETE /api/classes...");
    const delResult = await request('DELETE', `/api/classes/${newClass.id}`);
    console.log("Delete result:", delResult);

    console.log("\n✅ ALL TESTS PASSED");
  } catch (err) {
    console.error("\n❌ TEST FAILED:", err.message);
  }
}

runTests();
