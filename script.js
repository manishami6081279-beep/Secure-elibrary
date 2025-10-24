// --- Global Variables ---
let userPreferences = {
  aiSuggestions: true,
  autoCategorization: true,
  learningMode: true
};

let libraryStats = {
  documents: 0,
  aiToolsUsed: 0,
  storageUsed: 0
};

let currentUser = null;
let faceStream = null;

// --- Authentication Functions ---
function toggleAuth(type) {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('signup-form').style.display = 'none';
  document.getElementById('forgot-form').style.display = 'none';
  
  if (type === 'login') {
    document.getElementById('login-form').style.display = 'flex';
  } else if (type === 'signup') {
    document.getElementById('signup-form').style.display = 'flex';
  } else if (type === 'forgot') {
    document.getElementById('forgot-form').style.display = 'flex';
  }
}

function loginUser() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  
  if (!email || !password) {
    showNotification('Please enter both email/mobile and password', 'error');
    return;
  }
  
  // Simulate authentication
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => (u.email === email || u.mobile === email) && u.password === password);
  
  if (user) {
    currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    showNotification(`Welcome back, ${user.name}!`, 'success');
    
    // Initialize app
    initApp();
  } else {
    showNotification('Invalid credentials. Please try again.', 'error');
  }
}

function signupUser() {
  const name = document.getElementById('signup-name').value;
  const email = document.getElementById('signup-email').value;
  const mobile = document.getElementById('signup-mobile').value;
  const password = document.getElementById('signup-password').value;
  const confirm = document.getElementById('signup-confirm').value;
  
  if (!name || !email || !mobile || !password || !confirm) {
    showNotification('Please fill in all fields', 'error');
    return;
  }
  
  if (password !== confirm) {
    showNotification('Passwords do not match', 'error');
    return;
  }
  
  if (password.length < 6) {
    showNotification('Password must be at least 6 characters', 'error');
    return;
  }
  
  // Check if user already exists
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  if (users.find(u => u.email === email)) {
    showNotification('User with this email already exists', 'error');
    return;
  }
  
  // Create new user
  const newUser = {
    id: Date.now().toString(),
    name,
    email,
    mobile,
    password,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  
  showNotification('Account created successfully! Please login.', 'success');
  toggleAuth('login');
}

function sendOTP() {
  const mobile = document.getElementById('forgot-mobile').value;
  
  if (!mobile) {
    showNotification('Please enter your mobile number', 'error');
    return;
  }
  
  // Check if user exists
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.mobile === mobile);
  
  if (!user) {
    showNotification('No account found with this mobile number', 'error');
    return;
  }
  
  // Generate and store OTP (in a real app, this would be sent via SMS)
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  localStorage.setItem('resetOTP', otp);
  localStorage.setItem('resetMobile', mobile);
  
  // Show OTP section
  document.getElementById('otp-section').style.display = 'block';
  
  showNotification(`OTP sent to ${mobile}: ${otp} (In a real app, this would be sent via SMS)`, 'info');
}

function moveToNext(input, nextIndex) {
  if (input.value.length === 1) {
    const nextInput = document.querySelectorAll('.otp-input')[nextIndex];
    if (nextInput) {
      nextInput.focus();
    }
  }
}

function resetPassword() {
  const otpInputs = document.querySelectorAll('.otp-input');
  let otp = '';
  otpInputs.forEach(input => {
    otp += input.value;
  });
  
  const newPassword = document.getElementById('new-password').value;
  const storedOTP = localStorage.getItem('resetOTP');
  const storedMobile = localStorage.getItem('resetMobile');
  
  if (!newPassword) {
    showNotification('Please enter a new password', 'error');
    return;
  }
  
  if (otp !== storedOTP) {
    showNotification('Invalid OTP', 'error');
    return;
  }
  
  // Update user password
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const userIndex = users.findIndex(u => u.mobile === storedMobile);
  
  if (userIndex !== -1) {
    users[userIndex].password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
    
    // Clear OTP data
    localStorage.removeItem('resetOTP');
    localStorage.removeItem('resetMobile');
    
    showNotification('Password reset successfully!', 'success');
    toggleAuth('login');
  } else {
    showNotification('Error resetting password', 'error');
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  document.getElementById('auth-container').style.display = 'flex';
  document.getElementById('main-app').style.display = 'none';
  
  // Stop camera if running
  if (faceStream) {
    faceStream.getTracks().forEach(track => track.stop());
  }
  
  showNotification('Logged out successfully', 'info');
}

// --- Facial Recognition Functions ---
function startFaceRecognition() {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(function(stream) {
        faceStream = stream;
        document.getElementById('faceVideo').srcObject = stream;
        showNotification('Camera started. Position your face in the frame.', 'info');
      })
      .catch(function(error) {
        console.error('Camera error:', error);
        showNotification('Could not access camera. Please check permissions.', 'error');
      });
  } else {
    showNotification('Camera not supported on this device', 'error');
  }
}

function captureFace() {
  const video = document.getElementById('faceVideo');
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  
  // In a real app, this would send the image to a facial recognition API
  // For demo purposes, we'll simulate a successful recognition
  showNotification('Face captured. Processing...', 'info');
  
  setTimeout(() => {
    // Simulate successful facial recognition
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.length > 0) {
      // For demo, just log in with the first user
      currentUser = users[0];
      localStorage.setItem('currentUser', JSON.stringify(users[0]));
      document.getElementById('auth-container').style.display = 'none';
      document.getElementById('main-app').style.display = 'block';
      showNotification(`Welcome back, ${users[0].name}! Facial recognition successful.`, 'success');
      
      // Initialize app
      initApp();
      
      // Stop camera
      if (faceStream) {
        faceStream.getTracks().forEach(track => track.stop());
      }
    } else {
      showNotification('No registered users found. Please sign up first.', 'error');
    }
  }, 2000);
}

// --- Navigation ---
function navigate(id) {
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  
  if (id === 'library') {
    loadLibrary();
    updateLibraryStats();
  } else if (id === 'dashboard') {
    updateDashboard();
  } else if (id === 'profile') {
    updateProfile();
  }
  
  // Show notification for AI tools
  if (id === 'ai-tools') {
    showNotification('AI Tools activated. Try our advanced document analysis features!', 'info');
  }
}

// --- Date & Time ---
function updateDateTime() {
  const now = new Date();
  document.getElementById('datetime').textContent = now.toLocaleString();
}
setInterval(updateDateTime, 1000);
updateDateTime();

// --- Notification System ---
function showNotification(message, type = 'info') {
  const container = document.getElementById('notificationContainer');
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  
  let icon = 'fas fa-info-circle';
  if (type === 'success') icon = 'fas fa-check-circle';
  if (type === 'error') icon = 'fas fa-exclamation-circle';
  if (type === 'warning') icon = 'fas fa-exclamation-triangle';
  
  notification.innerHTML = `
    <i class="${icon}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(notification);
  
  // Show notification
  setTimeout(() => notification.classList.add('show'), 100);
  
  // Hide and remove after 5 seconds
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 5000);
}

// --- File Preview ---
function previewFile(input, type) {
  const file = input.files[0];
  if (!file) return;
  
  let previewElement, nameElement, sizeElement;
  
  if (type === 'encrypt') {
    previewElement = document.getElementById('encryptPreview');
    nameElement = document.getElementById('previewFileName');
    sizeElement = document.getElementById('previewFileSize');
  } else if (type === 'decrypt') {
    previewElement = document.getElementById('decryptPreview');
    nameElement = document.getElementById('decryptFileName');
    sizeElement = document.getElementById('decryptFileSize');
  } else if (type === 'ai') {
    previewElement = document.getElementById('aiPreview');
    nameElement = document.getElementById('aiFileName');
    sizeElement = document.getElementById('aiFileSize');
  }
  
  if (previewElement && nameElement && sizeElement) {
    nameElement.textContent = file.name;
    sizeElement.textContent = `${(file.size / 1024).toFixed(2)} KB`;
    previewElement.style.display = 'flex';
  }
}

// --- Security Level Indicator ---
document.getElementById('encryptKey').addEventListener('input', function() {
  const password = this.value;
  const securityLevel = document.getElementById('securityLevel');
  let strength = 0;
  
  // Simple password strength calculation
  if (password.length >= 8) strength += 25;
  if (password.length >= 12) strength += 25;
  if (/[A-Z]/.test(password)) strength += 25;
  if (/[0-9]/.test(password)) strength += 15;
  if (/[^A-Za-z0-9]/.test(password)) strength += 10;
  
  securityLevel.style.width = `${Math.min(strength, 100)}%`;
  
  // Change color based on strength
  if (strength < 50) {
    securityLevel.style.background = 'linear-gradient(90deg, var(--accent), var(--warning))';
  } else if (strength < 75) {
    securityLevel.style.background = 'linear-gradient(90deg, var(--warning), var(--ai))';
  } else {
    securityLevel.style.background = 'linear-gradient(90deg, var(--ai), var(--success))';
  }
});

// --- AES Encryption / Decryption ---
async function getKey(password, salt) {
  const enc = new TextEncoder();
  const keyMat = await crypto.subtle.importKey("raw", enc.encode(password), {name: "PBKDF2"}, false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    {name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256"},
    keyMat,
    {name: "AES-GCM", length: 256},
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptPDF() {
  const file = document.getElementById("fileInput").files[0];
  const password = document.getElementById("encryptKey").value;
  const tags = document.getElementById("fileTag").value;
  
  if (!file || !password) {
    showNotification("Please select a file and enter a password!", "error");
    return;
  }
  
  // Show AI thinking for encryption
  showNotification("AI is securing your document with advanced encryption...", "info");
  
  try {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await getKey(password, salt);
    const data = new Uint8Array(await file.arrayBuffer());
    const encrypted = await crypto.subtle.encrypt({name: "AES-GCM", iv}, key, data);
    
    const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
    combined.set(salt);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(encrypted), salt.length + iv.length);
    
    const blob = new Blob([combined], {type: "application/octet-stream"});
    const reader = new FileReader();
    
    reader.onload = () => {
      const base64 = reader.result.split(",")[1];
      saveToLibrary(file.name, base64, tags);
      showNotification("✅ File encrypted and saved securely!", "success");
      shareFile(blob, file.name + ".enc");
      
      // Update stats
      updateLibraryStats();
      updateDashboard();
    };
    
    reader.readAsDataURL(blob);
  } catch (error) {
    console.error("Encryption error:", error);
    showNotification("❌ Encryption failed. Please try again.", "error");
  }
}

async function decryptPDF() {
  const file = document.getElementById("encInput").files[0];
  const password = document.getElementById("decryptKey").value;
  
  if (!file || !password) {
    showNotification("Please select a file and enter a password!", "error");
    return;
  }
  
  // Show AI thinking
  const thinking = document.getElementById("decryptThinking");
  thinking.classList.add("active");
  
  try {
    const buffer = new Uint8Array(await file.arrayBuffer());
    const salt = buffer.slice(0, 16);
    const iv = buffer.slice(16, 28);
    const data = buffer.slice(28);
    
    const key = await getKey(password, salt);
    const decrypted = await crypto.subtle.decrypt({name: "AES-GCM", iv}, key, data);
    
    const blob = new Blob([decrypted], {type: "application/pdf"});
    const url = URL.createObjectURL(blob);
    const viewer = document.getElementById("pdfViewer");
    
    viewer.src = url;
    viewer.style.display = "block";
    
    thinking.classList.remove("active");
    showNotification("✅ Document decrypted successfully!", "success");
    
    // Record AI tool usage
    libraryStats.aiToolsUsed++;
    localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
  } catch (e) {
    thinking.classList.remove("active");
    showNotification("❌ Wrong password or corrupted file!", "error");
  }
}

// --- Library Management ---
function saveToLibrary(name, base64, tags = "") {
  let lib = JSON.parse(localStorage.getItem("library") || "[]");
  lib.push({
    name,
    data: base64,
    tags: tags.split(",").map(t => t.trim()),
    date: new Date().toLocaleString(),
    id: Date.now().toString()
  });
  
  localStorage.setItem("library", JSON.stringify(lib));
  updateLibraryStats();
}

function loadLibrary() {
  const list = document.getElementById("libraryList");
  const lib = JSON.parse(localStorage.getItem("library") || "[]");
  
  if (!lib.length) {
    list.innerHTML = "<li>No files stored. Encrypt your first PDF to get started!</li>";
    return;
  }
  
  list.innerHTML = "";
  lib.forEach((b, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${b.name}</strong> 
        <small>(${b.date})</small>
        <div style="font-size: 0.8rem; margin-top: 5px;">
          Tags: ${b.tags.join(", ") || "No tags"}
        </div>
      </div>
      <div>
        <button onclick="downloadFile(${i})"><i class="fas fa-download"></i> Download</button>
        <button onclick="shareStoredFile(${i})"><i class="fas fa-share-alt"></i> Share</button>
        <button onclick="removeFile(${i})" style="background: var(--accent2);"><i class="fas fa-trash"></i> Remove</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function removeFile(index) {
  let lib = JSON.parse(localStorage.getItem("library") || "[]");
  if (index >= 0 && index < lib.length) {
    lib.splice(index, 1);
    localStorage.setItem("library", JSON.stringify(lib));
    loadLibrary();
    updateLibraryStats();
    updateDashboard();
    showNotification("File removed from library", "info");
  }
}

function downloadFile(index) {
  const lib = JSON.parse(localStorage.getItem("library") || "[]");
  const blob = base64ToBlob(lib[index].data, "application/octet-stream");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = lib[index].name + ".enc";
  a.click();
  showNotification("Download started", "info");
}

function searchLibrary() {
  const val = document.getElementById("searchLib").value.toLowerCase();
  const lib = JSON.parse(localStorage.getItem("library") || "[]");
  const list = document.getElementById("libraryList");
  
  list.innerHTML = "";
  const filtered = lib.filter(f => 
    f.name.toLowerCase().includes(val) || 
    f.tags.some(t => t.toLowerCase().includes(val))
  );
  
  if (!filtered.length) {
    list.innerHTML = "<li>No files match your search.</li>";
    return;
  }
  
  filtered.forEach((b, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div>
        <strong>${b.name}</strong> 
        <small>(${b.date})</small>
        <div style="font-size: 0.8rem; margin-top: 5px;">
          Tags: ${b.tags.join(", ") || "No tags"}
        </div>
      </div>
      <div>
        <button onclick="downloadFile(${lib.findIndex(item => item.id === b.id)})"><i class="fas fa-download"></i> Download</button>
        <button onclick="shareStoredFile(${lib.findIndex(item => item.id === b.id)})"><i class="fas fa-share-alt"></i> Share</button>
      </div>
    `;
    list.appendChild(li);
  });
}

function sortLibrary(criteria) {
  let lib = JSON.parse(localStorage.getItem("library") || "[]");
  
  if (criteria === 'name') {
    lib.sort((a, b) => a.name.localeCompare(b.name));
  } else if (criteria === 'date') {
    lib.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
  
  localStorage.setItem("library", JSON.stringify(lib));
  loadLibrary();
  showNotification(`Library sorted by ${criteria}`, "info");
}

function base64ToBlob(base64, type) {
  const bytes = atob(base64);
  const arr = [];
  for (let i = 0; i < bytes.length; i++) arr.push(bytes.charCodeAt(i));
  return new Blob([new Uint8Array(arr)], {type});
}

// --- Share Files ---
function shareFile(blob, filename) {
  if (navigator.share) {
    const file = new File([blob], filename);
    navigator.share({
      files: [file],
      title: "Encrypted PDF",
      text: "Here is an encrypted PDF file from Secure AI E-Library."
    }).catch(console.error);
  } else {
    showNotification("Share API not supported. Download and share manually.", "info");
  }
}

function shareStoredFile(index) {
  const lib = JSON.parse(localStorage.getItem("library") || "[]");
  const blob = base64ToBlob(lib[index].data, "application/octet-stream");
  shareFile(blob, lib[index].name + ".enc");
}

// --- AI Tools ---
function aiSummarize() {
  const file = document.getElementById("aiPdf").files[0];
  if (!file) {
    showNotification("Please select a PDF to summarize.", "error");
    return;
  }
  
  const output = document.getElementById("aiOutput");
  const thinking = document.getElementById("summarizeThinking");
  
  thinking.classList.add("active");
  output.textContent = "";
  
  // Simulate AI processing
  setTimeout(() => {
    thinking.classList.remove("active");
    
    // Sample AI summary (in a real app, this would come from an AI service)
    const sampleSummary = `
📄 DOCUMENT SUMMARY
-------------------
Title: ${file.name.replace('.pdf', '')}
Generated: ${new Date().toLocaleString()}

📋 KEY POINTS:
• This document appears to be a sample PDF file for demonstration purposes
• The content structure suggests it contains multiple sections with varied information
• Key themes identified: technology, security, and information management

🔍 MAIN INSIGHTS:
1. The document emphasizes the importance of secure information handling
2. It discusses advanced technologies for data protection
3. Several best practices for digital security are outlined

💡 RECOMMENDATIONS:
- Consider implementing additional security layers for sensitive sections
- Regular updates to security protocols are advised
- User training on security practices would enhance protection

This AI-generated summary provides a high-level overview. For detailed understanding, review the full document.
    `;
    
    output.textContent = sampleSummary;
    showNotification("AI summary generated successfully!", "success");
    
    // Record AI tool usage
    libraryStats.aiToolsUsed++;
    localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
  }, 3000);
}

function aiAnalyzeContent() {
  showNotification("AI is analyzing document content...", "info");
  
  // Simulate AI analysis
  setTimeout(() => {
    const analysisResult = `
📊 CONTENT ANALYSIS REPORT
---------------------------
Document: Sample PDF Document
Analysis Date: ${new Date().toLocaleString()}

📈 CONTENT METRICS:
• Readability Score: 72/100 (Fairly accessible)
• Technical Complexity: Medium
• Key Concepts: 12 identified
• Sentiment: Neutral to Positive

🎯 KEY THEMES IDENTIFIED:
1. Data Security (35% relevance)
2. Information Management (25% relevance)
3. Technology Trends (20% relevance)
4. Best Practices (20% relevance)

🔤 LANGUAGE ANALYSIS:
• Primary Language: English
• Formality Level: Professional
• Tone: Informative and instructional

📑 DOCUMENT STRUCTURE:
• Clear section hierarchy detected
• Logical flow from introduction to implementation
• Effective use of examples and case studies

This analysis was generated by AI and should be used as a guide for further content exploration.
    `;
    
    document.getElementById("contentAnalysis").innerHTML = `<pre>${analysisResult}</pre>`;
    showNotification("Content analysis completed!", "success");
    
    // Record AI tool usage
    libraryStats.aiToolsUsed++;
    localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
  }, 2500);
}

function aiGenerateConceptMap() {
  showNotification("AI is generating a concept map...", "info");
  
  // Simulate concept map generation
  setTimeout(() => {
    document.getElementById("conceptMap").innerHTML = `
      <div style="background: rgba(0,0,0,0.2); padding: 20px; border-radius: 8px;">
        <h4>Concept Map: Data Security Framework</h4>
        <div style="display: flex; justify-content: center; margin: 20px 0;">
          <div style="text-align: center;">
            <div style="background: var(--ai); color: var(--dark); padding: 10px; border-radius: 8px; margin: 10px; display: inline-block;">
              Data Security
            </div>
            <div style="display: flex; justify-content: center;">
              <div style="margin: 0 10px;">
                <div style="background: var(--accent); padding: 8px; border-radius: 6px; margin: 5px;">
                  Encryption
                </div>
                <div style="background: var(--accent); padding: 8px; border-radius: 6px; margin: 5px;">
                  Access Control
                </div>
              </div>
              <div style="margin: 0 10px;">
                <div style="background: var(--accent); padding: 8px; border-radius: 6px; margin: 5px;">
                  Authentication
                </div>
                <div style="background: var(--accent); padding: 8px; border-radius: 6px; margin: 5px;">
                  Monitoring
                </div>
              </div>
            </div>
          </div>
        </div>
        <p><em>This is a simplified visualization. A full interactive concept map would be generated in a production environment.</em></p>
      </div>
    `;
    showNotification("Concept map generated!", "success");
    
    // Record AI tool usage
    libraryStats.aiToolsUsed++;
    localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
  }, 3000);
}

function aiOrganizeLibrary() {
  showNotification("AI is organizing your library...", "info");
  
  // Simulate AI organization
  setTimeout(() => {
    let lib = JSON.parse(localStorage.getItem("library") || "[]");
    
    // Add AI-generated tags if missing
    lib = lib.map(item => {
      if (!item.tags.length) {
        // Simple AI tag generation based on filename
        const name = item.name.toLowerCase();
        if (name.includes('report')) item.tags.push('Report', 'Analysis');
        if (name.includes('finance')) item.tags.push('Finance', 'Money');
        if (name.includes('security')) item.tags.push('Security', 'Protection');
        if (name.includes('guide')) item.tags.push('Guide', 'Tutorial');
        if (name.includes('contract')) item.tags.push('Legal', 'Contract');
        
        // Add a default tag if still empty
        if (!item.tags.length) item.tags.push('General');
      }
      return item;
    });
    
    localStorage.setItem("library", JSON.stringify(lib));
    loadLibrary();
    showNotification("AI has organized your library with smart tags!", "success");
    
    // Record AI tool usage
    libraryStats.aiToolsUsed++;
    localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
  }, 2000);
}

// --- Library Chat Assistant ---
function askLibraryAssistant() {
  const input = document.getElementById("libraryQuery");
  const query = input.value.trim();
  if (!query) return;
  
  const chatContainer = document.getElementById("libraryChat");
  
  // Add user message
  const userMessage = document.createElement("div");
  userMessage.className = "chat-message user-message";
  userMessage.textContent = query;
  chatContainer.appendChild(userMessage);
  
  // Clear input
  input.value = "";
  
  // Simulate AI thinking
  const thinkingMessage = document.createElement("div");
  thinkingMessage.className = "chat-message ai-message";
  thinkingMessage.innerHTML = `<i>Thinking...</i>`;
  chatContainer.appendChild(thinkingMessage);
  
  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;
  
  // Generate AI response after a delay
  setTimeout(() => {
    // Remove thinking message
    chatContainer.removeChild(thinkingMessage);
    
    // Add AI response
    const aiMessage = document.createElement("div");
    aiMessage.className = "chat-message ai-message";
    
    // Simple response logic based on query
    let response = "I'm not sure how to help with that. Try asking about your documents, organization, or search.";
    
    if (query.toLowerCase().includes("how many")) {
      const lib = JSON.parse(localStorage.getItem("library") || "[]");
      response = `You have ${lib.length} documents in your library.`;
    } else if (query.toLowerCase().includes("tag") || query.toLowerCase().includes("categor")) {
      response = "I can help organize your library with tags. Try using the 'AI Organize' button to automatically tag your documents.";
    } else if (query.toLowerCase().includes("search") || query.toLowerCase().includes("find")) {
      response = "Use the search box above to find documents by name or tags. You can also ask me to help you find specific content.";
    } else if (query.toLowerCase().includes("security") || query.toLowerCase().includes("encrypt")) {
      response = "Your documents are secured with AES-256 encryption. Each file requires a password to decrypt and view.";
    }
    
    aiMessage.textContent = response;
    chatContainer.appendChild(aiMessage);
    
    // Scroll to bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }, 1500);
}

// --- User Profile Functions ---
function enableBiometric() {
  showNotification("Biometric authentication enabled (simulated)", "success");
}

function changeMasterPassword() {
  showNotification("Password change functionality would be implemented here", "info");
}

// --- Stats and Dashboard Updates ---
function updateLibraryStats() {
  const lib = JSON.parse(localStorage.getItem("library") || "[]");
  libraryStats.documents = lib.length;
  
  // Calculate storage used (rough estimate)
  let totalSize = 0;
  lib.forEach(item => {
    // Approximate size from base64 (rough estimate)
    totalSize += (item.data.length * 3) / 4;
  });
  
  libraryStats.storageUsed = (totalSize / (1024 * 1024)).toFixed(2);
  localStorage.setItem("libraryStats", JSON.stringify(libraryStats));
}

function updateDashboard() {
  updateLibraryStats();
  
  document.getElementById("encryptedCount").textContent = libraryStats.documents;
  document.getElementById("storageUsed").textContent = libraryStats.storageUsed;
  
  const progress = document.getElementById("storageProgress");
  const storagePercent = Math.min((libraryStats.storageUsed / 100) * 100, 100);
  progress.style.width = `${storagePercent}%`;
}

function updateProfile() {
  document.getElementById("profileDocCount").textContent = libraryStats.documents;
  document.getElementById("aiToolsUsed").textContent = libraryStats.aiToolsUsed;
  document.getElementById("profileStorageUsed").textContent = libraryStats.storageUsed;
}

// --- Initialize Application ---
function initApp() {
  // Load user preferences
  const savedPrefs = localStorage.getItem("userPreferences");
  if (savedPrefs) {
    userPreferences = JSON.parse(savedPrefs);
    
    // Update UI to reflect preferences
    document.getElementById("aiSuggestions").checked = userPreferences.aiSuggestions;
    document.getElementById("autoCategorization").checked = userPreferences.autoCategorization;
    document.getElementById("learningMode").checked = userPreferences.learningMode;
  }
  
  // Load library stats
  const savedStats = localStorage.getItem("libraryStats");
  if (savedStats) {
    libraryStats = JSON.parse(savedStats);
  }
  
  // Set up preference change listeners
  document.getElementById("aiSuggestions").addEventListener("change", function() {
    userPreferences.aiSuggestions = this.checked;
    localStorage.setItem("userPreferences", JSON.stringify(userPreferences));
  });
  
  document.getElementById("autoCategorization").addEventListener("change", function() {
    userPreferences.autoCategorization = this.checked;
    localStorage.setItem("userPreferences", JSON.stringify(userPreferences));
  });
  
  document.getElementById("learningMode").addEventListener("change", function() {
    userPreferences.learningMode = this.checked;
    localStorage.setItem("userPreferences", JSON.stringify(userPreferences));
  });
  
  // Initialize dashboard
  updateDashboard();
  
  // Show welcome notification
  setTimeout(() => {
    showNotification("Welcome to Secure AI E-Library 2.0! Your documents are protected with advanced AI security.", "info");
  }, 1000);
}

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', function() {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    document.getElementById('auth-container').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    initApp();
  }
});