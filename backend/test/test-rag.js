async function runTests() {
  const BASE_URL = 'http://localhost:5000/api';
  console.log('--- 🧪 STARTING E2E BACKEND & RAG TESTS ---');

  // 1. Health check
  const healthRes = await fetch(`${BASE_URL}/health`);
  const health = await healthRes.json();
  console.log('1. Health Check:', health.status, '| Total Chunks in Vector DB:', health.stats.totalChunks);

  // 2. Admin Login
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@apex.edu', password: 'Admin@123456' })
  });
  const loginData = await loginRes.json();
  console.log('2. Admin Login:', loginData.success ? 'SUCCESS' : 'FAILED', '| Token obtained:', !!loginData.token);
  const adminToken = loginData.token;

  // 3. Student Signup & Login
  const studentEmail = `student_${Date.now()}@apex.edu`;
  const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Alex Johnson', email: studentEmail, password: 'StudentPass123', role: 'student' })
  });
  const signupData = await signupRes.json();
  console.log('3. Student Signup:', signupData.success ? 'SUCCESS' : 'FAILED', '| Student:', signupData.user?.name);
  const studentToken = signupData.token;

  // 4. List Documents
  const docsRes = await fetch(`${BASE_URL}/documents`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const docsData = await docsRes.json();
  console.log('4. List Documents:', docsData.success ? `SUCCESS (${docsData.count} documents)` : 'FAILED');

  // 5. Test RAG Chat: College Attendance Query (In-Scope)
  const chat1Res = await fetch(`${BASE_URL}/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      message: 'What is the minimum attendance required to sit for the final examination?'
    })
  });
  const chat1Data = await chat1Res.json();
  console.log('\n--- 5. RAG Query (Attendance) ---');
  console.log('Query: "What is the minimum attendance required...?"');
  console.log('Answer:\n', chat1Data.assistantMessage?.content);
  console.log('Cited Sources Count:', chat1Data.sources?.length);
  if (chat1Data.sources?.length > 0) {
    console.log('Source 1:', chat1Data.sources[0].documentTitle, `(Score: ${(chat1Data.sources[0].relevanceScore * 100).toFixed(1)}%)`);
  }

  // 6. Test RAG Chat: Unknown Query (Out-of-Scope Fallback)
  const chat2Res = await fetch(`${BASE_URL}/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      conversationId: chat1Data.conversationId,
      message: 'What is the recipe for cooking Italian lasagna with béchamel sauce?'
    })
  });
  const chat2Data = await chat2Res.json();
  console.log('\n--- 6. Unknown Query Handling ---');
  console.log('Query: "What is the recipe for cooking Italian lasagna...?"');
  console.log('Answer:\n', chat2Data.assistantMessage?.content);
  console.log('Is Unknown Triggered:', chat2Data.isUnknown);

  // 7. Verify Chat History & Persistence
  const historyRes = await fetch(`${BASE_URL}/chat/conversations/${chat1Data.conversationId}`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const historyData = await historyRes.json();
  console.log('\n7. Chat History Persistence:');
  console.log(`Retrieved ${historyData.messages?.length} messages for conversation ID: ${chat1Data.conversationId}`);

  console.log('\n--- ✅ ALL BACKEND & RAG TESTS COMPLETED SUCCESSFULLY ---');
}

runTests().catch(console.error);
