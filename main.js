const form = document.getElementById('uploadForm');
const statusEl = document.getElementById('status');
const suggestionsEl = document.getElementById('suggestions');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.textContent = 'Uploading...';
  suggestionsEl.innerHTML = '';

  const fileInput = document.getElementById('file');
  const style = document.getElementById('style').value;
  if (!fileInput.files || fileInput.files.length === 0) {
    statusEl.textContent = 'Please select a file.';
    return;
  }

  const formData = new FormData();
  formData.append('file', fileInput.files[0]);
  formData.append('style', style);

  try {
    const resp = await fetch('https://localhost:5001/api/design/generate', {
      method: 'POST',
      body: formData
    });
    if (!resp.ok) {
      const txt = await resp.text();
      statusEl.textContent = 'Error: ' + resp.status + ' - ' + txt;
      return;
    }
    const json = await resp.json();
    statusEl.textContent = json.message || 'Design generated';
    if (json.suggestions) {
      json.suggestions.forEach(s => {
        const d = document.createElement('div');
        d.innerHTML = `<h3>${s.title}</h3><p>${s.description}</p>`;
        suggestionsEl.appendChild(d);
      });
    }
  } catch (err) {
    statusEl.textContent = 'Request failed: ' + err.message;
  }
});
