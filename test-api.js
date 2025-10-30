const API_URL = process.env.API_URL || 'http://localhost:3000';
const TOKEN = '4dc521360661063088e29f4fcbf46350db470923';
const CHARACTER_ID = 'iV5qb8ttzD7Ytl69U_-ONcW2tW_lrFrOVKExyKJHlJM';

async function testNonStreaming() {
  console.log('\n1. Testing non-streaming request...\n');
  
  const response = await fetch(`${API_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({
      model: CHARACTER_ID,
      messages: [
        { role: 'user', content: 'Hello! What is your name?' }
      ],
      stream: false
    })
  });

  const data = await response.json();
  console.log('Response:', JSON.stringify(data, null, 2));
}

async function testStreaming() {
  console.log('\n2. Testing streaming request...\n');
  
  const response = await fetch(`${API_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({
      model: CHARACTER_ID,
      messages: [
        { role: 'user', content: 'Tell me a short joke' }
      ],
      stream: true
    })
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    process.stdout.write(chunk);
  }
  
  console.log('\n');
}

async function testConversationHistory() {
  console.log('\n3. Testing with conversation history...\n');
  
  const response = await fetch(`${API_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({
      model: CHARACTER_ID,
      messages: [
        { role: 'user', content: 'My name is Alex' },
        { role: 'assistant', content: 'Nice to meet you, Alex!' },
        { role: 'user', content: 'What is my name?' }
      ],
      stream: false
    })
  });

  const data = await response.json();
  console.log('Response:', JSON.stringify(data, null, 2));
}

async function testErrorHandling() {
  console.log('\n4. Testing error handling (invalid token)...\n');
  
  const response = await fetch(`${API_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer invalid_token_12345',
    },
    body: JSON.stringify({
      model: CHARACTER_ID,
      messages: [
        { role: 'user', content: 'Hello' }
      ]
    })
  });

  const data = await response.json();
  console.log('Error Response:', JSON.stringify(data, null, 2));
}

async function runTests() {
  console.log('Testing Character.AI to OpenAI API Proxy');
  console.log('==========================================');
  
  try {
    await testNonStreaming();
    await testStreaming();
    await testConversationHistory();
    await testErrorHandling();
    
    console.log('\nTests completed!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

runTests();
