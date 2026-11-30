const $ = id => document.getElementById(id);
const colour = 'royalblue';
let orient = 'portrait', stream = null, facing = 'user', zoom = 1, currentBlob = null, currentName = '', deferredInstall = null;
const framePath = () => `assets/${colour}-${orient}.png`;

// Koordinat ruang foto mengikut dimensi sebenar PNG bingkai.
const PHOTO_BOX = {
  portrait:  { x: 84,  y: 420, w: 918,  h: 880 },
  landscape: { x: 104, y: 352, w: 1464, h: 480 }
};

function theme() {
  document.documentElement.style.setProperty('--accent', '#173b80');
  document.documentElement.style.setProperty('--accent2', '#315da7');
  document.querySelectorAll('[data-orient]').forEach(b => b.classList.toggle('selected', b.dataset.orient === orient));
  $('miniFrame').src = framePath();
  $('liveFrame').src = framePath();
  $('stage').classList.toggle('landscape', orient === 'landscape');
  $('stage').classList.toggle('portrait', orient === 'portrait');
  $('cameraTitle').textContent = `Kamera • Royal Blue • ${orient === 'portrait' ? 'Potret' : 'Landskap'}`;
}
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
  if (id === 'camera') startCamera(); else stopCamera();
}
document.querySelectorAll('[data-orient]').forEach(b => b.onclick = () => { orient = b.dataset.orient; theme(); });
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
$('startBtn').onclick = () => { theme(); show('camera'); };

async function startCamera() {
  try {
    stopCamera();
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1600 }, height: { ideal: 1200 }, aspectRatio: { ideal: 4 / 3 } } });
    $('video').srcObject = stream; $('videoBlur').srcObject = stream;
    $('cameraMsg').textContent = 'Kamera sedia. Pastikan wajah berada di dalam ruang bingkai.';
  } catch (e) {
    $('cameraMsg').textContent = 'Kamera tidak dapat dibuka. Benarkan akses kamera atau pilih foto melalui Galeri.';
  }
}
function stopCamera() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
$('switchBtn').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCamera(); };
$('zoom').oninput = e => {
  zoom = Number(e.target.value);
  $('zoomText').textContent = zoom === 0 ? 'Muat penuh' : `${zoom.toFixed(2)}×`;
  $('video').style.objectFit = zoom === 0 ? 'contain' : 'cover';
  $('video').style.transform = zoom === 0 ? 'none' : `scale(${zoom})`;
  $('videoBlur').style.display = zoom === 0 ? 'block' : 'none';
};
function loadImage(file) { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { renderPhoto(im); URL.revokeObjectURL(u); }; im.src = u; }
$('galleryBtn').onclick = () => $('fileInput').click();
$('fileInput').onchange = e => { if (e.target.files[0]) loadImage(e.target.files[0]); e.target.value = ''; };
$('captureBtn').onclick = async () => {
  if (!$('video').videoWidth) { $('cameraMsg').textContent = 'Kamera belum bersedia. Cuba lagi sebentar.'; return; }
  const c = $('countdown'); c.classList.remove('hidden');
  for (let n = 3; n > 0; n--) { c.textContent = n; await new Promise(r => setTimeout(r, 700)); }
  c.classList.add('hidden'); $('flash').classList.remove('on'); void $('flash').offsetWidth; $('flash').classList.add('on');
  const cv = document.createElement('canvas'); cv.width = $('video').videoWidth; cv.height = $('video').videoHeight;
  cv.getContext('2d').drawImage($('video'), 0, 0);
  const im = new Image(); im.onload = () => renderPhoto(im); im.src = cv.toDataURL('image/jpeg', .94);
};

function renderPhoto(photo) {
  const fr = new Image();
  fr.onload = () => {
    const out = document.createElement('canvas'); out.width = fr.naturalWidth; out.height = fr.naturalHeight;
    const ctx = out.getContext('2d'); const b = PHOTO_BOX[orient];
    // Foto dilukis dahulu di belakang bingkai. PNG alpha mengekalkan semua hiasan di hadapan.
    ctx.save(); ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();
    ctx.filter = 'blur(28px)'; drawCover(ctx, photo, b.x - 28, b.y - 28, b.w + 56, b.h + 56, 1.12);
    ctx.filter = 'none'; ctx.fillStyle = 'rgba(15,25,45,.16)'; ctx.fillRect(b.x, b.y, b.w, b.h);
    drawCover(ctx, photo, b.x, b.y, b.w, b.h, zoom); ctx.restore();
    // Lapisan bingkai paling atas: piala, topi, buku dan reben tidak boleh ditindih foto.
    ctx.drawImage(fr, 0, 0, out.width, out.height);
    out.toBlob(async blob => {
      if (!blob) { openStatus('Tidak dapat menghasilkan foto. Cuba sekali lagi.', 'wait'); return; }
      currentBlob = blob; currentName = makeName(); $('resultImage').src = URL.createObjectURL(blob); show('result'); await queueAndUpload(blob, currentName);
    }, 'image/jpeg', .94);
  };
  fr.onerror = () => openStatus('Bingkai tidak dapat dimuatkan. Semak fail PNG dalam folder assets.', 'wait');
  fr.src = framePath();
}
function drawCover(ctx, img, x, y, w, h, z) {
  const s = Math.max(w / img.width, h / img.height);
  const scale = z === 0 ? Math.min(w / img.width, h / img.height) : s * z;
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
function makeName() {
  const d = new Date(), date = d.toISOString().slice(0, 10).replaceAll('-', '');
  const time = [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, '0')).join('');
  return `SKTemai2026_${colour}_${orient === 'portrait' ? 'potret' : 'landskap'}_${date}_${time}.jpg`;
}
function openStatus(t, kind = '') { $('uploadStatus').textContent = t; $('uploadStatus').className = `status ${kind}`; }
const DB = 'suprims-photo-queue', STORE = 'photos';
function dbOpen() { return new Promise((res, rej) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore(STORE, { keyPath: 'name' }); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function queueAndUpload(blob, name) {
  openStatus('Menyimpan salinan foto pada peranti…');
  try {
    const db = await dbOpen();
    await new Promise((res, rej) => { const tx = db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put({ name, blob, created: Date.now() }); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    openStatus('Foto disimpan pada peranti. Menghantar ke Google Drive…'); await syncQueue();
  } catch (e) { openStatus('Tidak dapat menyimpan foto. Pastikan ruang simpanan peranti mencukupi.', 'wait'); }
}
async function syncQueue() {
  if (!navigator.onLine) { openStatus('Tiada internet. Foto menunggu untuk dihantar semula.', 'wait'); return; }
  const url = window.SUPRIMS_CONFIG?.GOOGLE_SCRIPT_URL;
  if (!url || url.includes('PASTE_')) { openStatus('Foto selamat pada peranti. Pautan Google Drive belum ditetapkan.', 'wait'); return; }
  try {
    const db = await dbOpen();
    const items = await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    for (const item of items) {
      const data = await blobToBase64(item.blob);
      // no-cors tidak membolehkan browser membaca respons Google. Simpan dalam barisan sehingga AJK mengesahkan fail di Drive.
      await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ filename: item.name, mimeType: 'image/jpeg', base64: data }) });
    }
    openStatus('Permintaan muat naik dihantar. Sila semak folder Google Drive untuk pengesahan.', 'wait');
  } catch (e) { openStatus('Sambungan terganggu. Foto kekal dalam barisan untuk dihantar semula.', 'wait'); }
}
function blobToBase64(blob) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); }); }
window.addEventListener('online', syncQueue);
if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) $('saveBtn').textContent = 'Simpan ke Foto';
$('saveBtn').onclick = async () => {
  if (!currentBlob) return; const file = new File([currentBlob], currentName, { type: 'image/jpeg' });
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.share && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Foto SUPRIMS 2026' }); $('saveTip').textContent = 'Dalam menu Kongsi, pilih Simpan Imej untuk menyimpan ke Foto.'; } catch (e) {}
  } else { const u = URL.createObjectURL(currentBlob), a = document.createElement('a'); a.href = u; a.download = currentName; a.click(); URL.revokeObjectURL(u); $('saveTip').textContent = 'Foto telah dimuat turun ke peranti.'; }
};
$('retakeBtn').onclick = () => show('camera');
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; $('installBtn').classList.remove('hidden'); });
$('installBtn').onclick = async () => { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } };
if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) $('iphoneTip').classList.remove('hidden');
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
theme();
