async function testOllama() {
  console.log('📡 Testing local Ollama service connection...');
  try {
    const res = await fetch('http://localhost:11434/api/tags');
    if (res.ok) {
      const data = await res.json();
      console.log('✅ Ollama is running successfully on port 11434!');
      console.log('Available models:', data.models ? data.models.map(m => m.name) : 'No models pulled yet.');
    } else {
      console.error(`❌ Ollama server responded with status: ${res.status}`);
    }
  } catch (e) {
    console.error('❌ Could not connect to Ollama. Make sure it is running on your host machine (e.g. run "ollama serve").');
    console.error(`Error details: ${e.message}`);
  }
}

testOllama();
