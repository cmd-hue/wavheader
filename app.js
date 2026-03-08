const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const info = document.getElementById('info');
const stripBtn = document.getElementById('stripBtn');
const downloadLink = document.getElementById('downloadLink');

let currentFile = null;
let strippedBlob = null;

function resetUI(){
  currentFile = null;
  strippedBlob = null;
  stripBtn.disabled = true;
  downloadLink.hidden = true;
  downloadLink.removeAttribute('href');
  downloadLink.textContent = '';
}

function showInfo(text, isError = false){
  info.innerHTML = isError ? `<span class="error">${text}</span>` : text;
}

function handleFile(file){
  resetUI();
  if (!file) return;
  currentFile = file;
  showInfo(`${file.name} • ${formatBytes(file.size)}`);
  if (file.size <= 44){
    showInfo('File too small to strip (≤44 bytes).', true);
    return;
  }
  // allow only wav-ish mime or .wav extension
  if (!(file.type === 'audio/wav' || /\.wav$/i.test(file.name) || file.type === 'audio/x-wav')){
    showInfo('Warning: file is not identified as WAV. Proceeding anyway.');
  }
  stripBtn.disabled = false;
}

function formatBytes(bytes){
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
  return (bytes/(1024*1024)).toFixed(2) + ' MB';
}

async function stripHeader(){
  if (!currentFile) return;
  showInfo('Processing…');
  const arr = new Uint8Array(await currentFile.arrayBuffer());
  if (arr.byteLength <= 44){
    showInfo('File too small to strip (≤44 bytes).', true);
    return;
  }
  const stripped = arr.subarray(44);
  strippedBlob = new Blob([stripped], {type: 'audio/wav'});
  const name = currentFile.name.replace(/(\.wav)?$/i, '') + '-stripped.wav';
  const url = URL.createObjectURL(strippedBlob);
  downloadLink.href = url;
  downloadLink.download = name;
  downloadLink.textContent = `Download ${name}`;
  downloadLink.hidden = false;
  showInfo(`Stripped: ${formatBytes(stripped.byteLength)} (header removed)`);
}

fileInput.addEventListener('change', (e)=>{
  const f = e.target.files && e.target.files[0];
  handleFile(f);
});

;['dragenter','dragover'].forEach(ev=>{
  dropZone.addEventListener(ev, (e)=>{
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.add('drag');
  }, {passive:false});
});

;['dragleave','dragend','drop'].forEach(ev=>{
  dropZone.addEventListener(ev, (e)=>{
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('drag');
  }, {passive:false});
});

dropZone.addEventListener('drop', (e)=>{
  const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  handleFile(f);
});

stripBtn.addEventListener('click', stripHeader);

// keyboard accessible: pressing Enter/Space on dropZone triggers file input
dropZone.addEventListener('keydown', (e)=>{
  if (e.key === 'Enter' || e.key === ' ') fileInput.click();
});

// initialize
resetUI();
showInfo('Choose or drop a WAV file to remove the first 44 bytes (common WAV header).');