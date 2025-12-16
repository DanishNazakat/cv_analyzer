// public/js/analyzer.js

const API_ENDPOINT = 'http://localhost:3000/api/analyzeCV'; // Aapka Node.js API endpoint

async function analyzeCV() {
    // 1. Inputs Collect Karein
    const cvText = document.getElementById('cvText').value; 
    const jobDescriptionText = document.getElementById('jobDescriptionText').value;
    
    // UI Elements
    const resultsDiv = document.getElementById('results');
    const loadingDiv = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    
    // Reset state
    resultsDiv.style.display = 'none';
    errorDiv.textContent = '';
    
    if (!cvText || !jobDescriptionText) {
        errorDiv.textContent = 'Please paste both your CV and the Job Description.';
        return;
    }
    
    // 2. Loading State On Karein
    loadingDiv.style.display = 'block';

    try {
        // 3. API Call
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Agar aap ne login/signup banaya hai toh yahan Authorization header bhi jaega
                // 'Authorization': 'Bearer ' + localStorage.getItem('token')
            },
            body: JSON.stringify({ cvText, jobDescriptionText })
        });

        // 4. Response Handle Karein
        const data = await response.json();

        if (!response.ok || data.success === false) {
            // Server side error (jaise 400 ya 500)
            throw new Error(data.message || 'Analysis failed due to server issue.');
        }

        // 5. Results Display Karein
        const analysisData = data.data; // Aapka result yahan hai

        document.getElementById('atsScore').textContent = analysisData.ats_score;
        document.getElementById('aiScore').textContent = analysisData.ai_score;
        
        // Improvements list populate karein
        const improvementList = document.getElementById('improvementList');
        improvementList.innerHTML = ''; // Purana content hatayein
        analysisData.improvements.forEach(suggestion => {
            const li = document.createElement('li');
            li.textContent = suggestion;
            improvementList.appendChild(li);
        });

        // Improved CV dikhayein
        document.getElementById('improvedCV').textContent = analysisData.improved_cv;
        
        resultsDiv.style.display = 'block'; // Results div dikhayein
        
    } catch (error) {
        console.error('Frontend Fetch Error:', error);
        errorDiv.textContent = 'Error: ' + error.message;
        
    } finally {
        // 6. Loading State Off Karein
        loadingDiv.style.display = 'none';
    }
}