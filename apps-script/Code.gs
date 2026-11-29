const FOLDER_ID = '15opyFF6G4ydgQGP29cINh95OeAevg48L';
const MAX_BYTES = 10 * 1024 * 1024; // Had maksimum 10 MB setiap foto

function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.mimeType !== 'image/jpeg') throw new Error('Hanya fail JPEG dibenarkan.');
    if (!/^SKTemai2026_(silver|royalblue)_(potret|landskap)_\d{8}_\d{6}\.jpg$/i.test(body.filename || '')) {
      throw new Error('Nama fail tidak sah.');
    }
    const raw = Utilities.base64Decode(body.base64 || '');
    if (!raw.length || raw.length > MAX_BYTES) throw new Error('Saiz fail tidak sah atau melebihi 10 MB.');
    // Semak tandatangan JPEG: FF D8 FF
    if (raw[0] !== 255 || raw[1] !== 216 || raw[2] !== 255) throw new Error('Kandungan bukan JPEG yang sah.');
    const blob = Utilities.newBlob(raw, 'image/jpeg', body.filename);
    const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);
    return json({ ok: true, id: file.getId(), name: file.getName() });
  } catch (err) {
    return json({ ok: false, error: String(err.message || err) });
  }
}

function doGet() {
  return json({ ok: true, message: 'SUPRIMS PHOTO UPLOADER aktif.' });
}
function json(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
