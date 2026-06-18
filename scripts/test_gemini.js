const fs = require('fs');
const path = require('path');

// Read .env file from root
try {
  const envPath = path.join(__dirname, '..', '.env');
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/GEMINI_API_KEY\s*=\s*(.*)/);
  if (!match || !match[1]) {
    console.error('❌ GEMINI_API_KEY not found in .env file!');
    process.exit(1);
  }
  
  const apiKey = match[1].trim();
  console.log(`🔍 Found Gemini API Key in .env: "${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}"`);
  
  runTest(apiKey);
} catch (e) {
  console.error('❌ Failed to read .env file:', e.message);
}

async function runTest(apiKey) {
  console.log('📡 Listing available models for your API key...');
  const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    const listRes = await fetch(listUrl);
    if (listRes.ok) {
      const listData = await listRes.json();
      console.log('✅ Connected successfully! Authorized models list:');
      const names = listData.models ? listData.models.map(m => m.name.replace('models/', '')) : [];
      console.log(names);
      
      // Select the first pro or flash model that is available
      let testModel = 'gemini-1.5-pro';
      if (names.length > 0) {
        const hasPro = names.includes('gemini-1.5-pro');
        const hasFlash = names.includes('gemini-1.5-flash');
        if (!hasPro && hasFlash) {
          testModel = 'gemini-1.5-flash';
          console.log(`⚠️ "gemini-1.5-pro" was not found in your list. Trying "gemini-1.5-flash" instead.`);
        } else if (names.includes('gemini-1.5-pro-002')) {
          testModel = 'gemini-1.5-pro-002';
        } else if (names.includes('gemini-2.0-flash-exp')) {
          testModel = 'gemini-2.0-flash-exp';
        } else if (names.length > 0) {
          testModel = names[0];
        }
      }
      
      console.log(`📡 Sending test request using model: "${testModel}"...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${testModel}:generateContent?key=${apiKey}`;
      const payload = {
        contents: [{ parts: [{ text: 'Hello, respond with one word "Ready".' }] }]
      };
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      const status = response.status;
      const text = await response.text();
      
      console.log(`\n📊 Response status code: ${status}`);
      if (response.ok) {
        console.log('✅ Success! Model generation test succeeded.');
        console.log('Response content:', text);
      } else {
        console.error('❌ Generation test failed. Error:');
        console.error(text);
      }
      
    } else {
      console.error(`❌ Failed to list models. Status: ${listRes.status}`);
      console.error(await listRes.text());
    }
  } catch (e) {
    console.error('❌ Request failed:', e.message);
  }
}
