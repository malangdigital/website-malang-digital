/**
 * Malang Digital - Google Apps Script backend
 * Production-ready F1/F2/F3 + Catalog CMS
 *
 * Sheets:
 *   ORDERS  -> order management
 *   CATALOG -> public catalog/content
 * Images are stored in Google Drive in a dedicated folder.
 *
 * Web app:
 *   GET  ?orderId=...                         public order status
 *   POST form action=admin_list                 admin order list
 *   GET  ?action=catalog_list                 public catalog
 *   POST JSON/text/form action=admin_update   admin order update
 *   POST form action=catalog_upsert            create/update catalog item
 *   POST form action=catalog_delete            delete catalog item
 *   POST form action=catalog_bulk_upsert       import catalog items
 */

const SHEET_NAME = 'ORDERS';
const CATALOG_SHEET_NAME = 'CATALOG';
const TZ = Session.getScriptTimeZone() || 'Asia/Jakarta';

const HEADERS = [
  'Order ID','Created At','Service','Customer Name','WhatsApp','Package',
  'Template / Project','Status','Payment Status','Amount','Notes Internal',
  'Public Note','Last Updated','Brand','Groom','Bride','Event Date','Reference URL'
];

const CATALOG_HEADERS = [
  'ID','Type','Slug','Name','Category','Theme','Description','Image URL',
  'Hero Image URL','Live URL','Active','Sort Order','Drive File ID','Created At','Updated At'
];

const MAX = {
  customerName: 80, whatsapp: 30, brand: 100, package: 40, template: 120,
  projectType: 80, groom: 80, bride: 80, eventDate: 30, notes: 2000,
  referenceUrl: 500, publicNote: 1000,
  catalogName: 120, catalogCategory: 60, catalogTheme: 40,
  catalogDescription: 1000, catalogUrl: 1000, catalogSlug: 100,
  imageData: 4 * 1024 * 1024
};

const ALLOWED_CATALOG_TYPES = ['invitation', 'website'];

function doPost(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const body = tryParseJsonBody_(e);
    const payload = Object.keys(body).length ? body : params;
    const action = String(payload.action || '').trim().toLowerCase();

    if (action === 'admin_list') return doAdminListPost_(payload);
    if (action === 'admin_update') return doAdminUpdatePost_(payload);
    if (action === 'catalog_list_admin') return doCatalogListAdminPost_(payload);
    if (action === 'catalog_upsert') return doCatalogUpsertPost_(payload);
    if (action === 'catalog_delete') return doCatalogDeletePost_(payload);
    if (action === 'catalog_bulk_upsert') return doCatalogBulkUpsertPost_(payload);

    const clean = sanitizePayload_(payload);
    validatePayload_(clean);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getOrdersSheet_(ss);
    const prefix = clean.service === 'Website' ? 'WEB' : 'INV';

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    let orderId;
    try {
      orderId = makeOrderId_(sheet, prefix);
      const createdAt = new Date();
      sheet.appendRow([
        orderId, createdAt, clean.service, clean.customerName, clean.whatsapp,
        clean.package, clean.template || clean.projectType || '', 'BARU', 'BELUM', '',
        clean.notes || '', '', createdAt, clean.brand || '', clean.groom || '',
        clean.bride || '', clean.eventDate || '', clean.referenceUrl || ''
      ]);
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true, orderId, message: 'Order berhasil diterima.' });
  } catch (err) {
    return jsonError_(err);
  }
}

function doGet(e) {
  try {
    const params = e && e.parameter ? e.parameter : {};
    const action = String(params.action || '').trim().toLowerCase();

    if (action === 'admin_list') return doAdminListGet_(params);
    if (action === 'catalog_list') return doCatalogListGet_();

    const orderId = String(params.orderId || '').trim();
    if (!orderId) return json_({ ok: false, message: 'Order ID wajib diisi.' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet || sheet.getLastRow() < 2) {
      return json_({ ok: false, message: 'Order tidak ditemukan.' });
    }

    const values = sheet.getDataRange().getValues();
    const headers = values.shift().map(h => String(h).trim());
    const idx = Object.fromEntries(headers.map((h, i) => [h, i]));
    const row = values.find(r =>
      String(r[idx['Order ID']] || '').trim().toUpperCase() === orderId.toUpperCase()
    );

    if (!row) return json_({ ok: false, message: 'Order tidak ditemukan.' });

    const service = String(row[idx['Service']] || '');
    const status = String(row[idx['Status']] || 'BARU');
    const publicNote = String(row[idx['Public Note']] || '');

    return json_({
      ok: true,
      orderId: String(row[idx['Order ID']] || ''),
      customerName: String(row[idx['Customer Name']] || ''),
      service,
      package: String(row[idx['Package']] || ''),
      templateProject: String(row[idx['Template / Project']] || ''),
      publicNote,
      timeline: buildTimeline_(service, status, publicNote),
      lastUpdated: formatDate_(row[idx['Last Updated']])
    });
  } catch (err) {
    return jsonError_(err);
  }
}

function tryParseJsonBody_(e) {
  if (!e || !e.postData || !e.postData.contents) return {};
  const text = String(e.postData.contents || '').trim();
  if (!text || text[0] !== '{') return {};
  try { return JSON.parse(text); } catch (_) { return {}; }
}

function sanitizePayload_(p) {
  const pick = key => String(p[key] == null ? '' : p[key]).trim();
  return {
    service: pick('service'), customerName: pick('customerName').slice(0, MAX.customerName),
    whatsapp: pick('whatsapp').slice(0, MAX.whatsapp), package: pick('package').slice(0, MAX.package),
    template: pick('template').slice(0, MAX.template), projectType: pick('projectType').slice(0, MAX.projectType),
    brand: pick('brand').slice(0, MAX.brand), groom: pick('groom').slice(0, MAX.groom),
    bride: pick('bride').slice(0, MAX.bride), eventDate: pick('eventDate').slice(0, MAX.eventDate),
    notes: pick('notes').slice(0, MAX.notes), referenceUrl: pick('referenceUrl').slice(0, MAX.referenceUrl)
  };
}

function validatePayload_(p) {
  if (!['Undangan Digital', 'Website'].includes(p.service)) throw new Error('Layanan tidak valid.');
  if (!p.customerName) throw new Error('Nama wajib diisi.');
  if (!p.whatsapp) throw new Error('Nomor WhatsApp wajib diisi.');
  if (p.service === 'Undangan Digital' && !['Basic', 'Eksklusif'].includes(p.package)) {
    throw new Error('Paket undangan tidak valid.');
  }
  if (p.service === 'Website' && p.package && !['Basic', 'Pro'].includes(p.package)) {
    throw new Error('Paket website tidak valid.');
  }
  if (p.referenceUrl && !/^https?:\/\//i.test(p.referenceUrl)) {
    throw new Error('URL referensi harus diawali http:// atau https://.');
  }
}

function getOrdersSheet_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  ensureHeaders_(sheet, HEADERS);
  return sheet;
}

function ensureHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    return;
  }
  const width = Math.max(sheet.getLastColumn(), headers.length);
  const first = sheet.getRange(1, 1, 1, width).getValues()[0].map(v => String(v || '').trim());
  const blank = first.every(v => !v);
  if (blank) sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Append missing columns without disturbing existing data.
  const existing = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0].map(v => String(v || '').trim());
  headers.forEach(h => {
    if (!existing.includes(h)) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(h);
    }
  });
  sheet.setFrozenRows(1);
}

function makeOrderId_(sheet, prefix) {
  const yy = Utilities.formatDate(new Date(), TZ, 'yy');
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return `MD-${prefix}-${yy}001`;

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  let max = 0;
  for (let i = 0; i < ids.length; i++) {
    const id = String(ids[i][0] || '');
    const m = id.match(new RegExp('^MD-' + prefix + '-' + yy + '(\\d{3,})$'));
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `MD-${prefix}-${yy}${String(max + 1).padStart(3, '0')}`;
}

function buildTimeline_(service, status, publicNote) {
  const inv = ['BARU','DIKONFIRMASI','PENGERJAAN','SELESAI / PREVIEW','MENUNGGU PEMBAYARAN','REVISI','SELESAI'];
  const web = ['BARU','KONSULTASI','MENUNGGU DP','DP DITERIMA','PENGERJAAN','PREVIEW','REVISI','MENUNGGU PELUNASAN','SELESAI'];
  const labels = service === 'Website' ? web : inv;
  const normalized = String(status || '').trim().toUpperCase();
  const index = labels.indexOf(normalized);
  return labels.map((label, i) => ({
    label,
    done: index >= 0 ? i <= index : i === 0,
    current: label === normalized,
    note: label === normalized ? String(publicNote || '') : ''
  }));
}

function formatDate_(value) {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (isNaN(d.getTime())) return '';
  return Utilities.formatDate(d, TZ, 'dd MMM yyyy HH:mm');
}

function doAdminListPost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return json_({ ok: true, orders: getAdminOrders_(ss) });
}

function doAdminListGet_(params) {
  requireAdmin_(String(params.adminKey || ''));
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return json_({ ok: true, orders: getAdminOrders_(ss) });
}

function doAdminUpdatePost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  const orderId = String(payload.orderId || '').trim();
  const status = String(payload.status || '').trim();
  const paymentStatus = String(payload.paymentStatus || '').trim();
  const publicNote = payload.publicNote == null ? '' : String(payload.publicNote).slice(0, MAX.publicNote);

  if (!orderId) throw new Error('Order ID wajib diisi.');
  if (!status) throw new Error('Status wajib diisi.');
  if (!['BELUM','DP','LUNAS'].includes(paymentStatus)) throw new Error('Payment Status tidak valid.');

  const allowedStatuses = [
    'BARU','DIKONFIRMASI','PENGERJAAN','SELESAI / PREVIEW','MENUNGGU PEMBAYARAN','REVISI','SELESAI',
    'KONSULTASI','MENUNGGU DP','DP DITERIMA','PREVIEW','MENUNGGU PELUNASAN'
  ];
  if (!allowedStatuses.includes(status)) throw new Error('Status tidak valid.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return json_(updateOrderById_(SpreadsheetApp.getActiveSpreadsheet(), orderId, { status, paymentStatus, publicNote }));
  } finally {
    lock.releaseLock();
  }
}

function requireAdmin_(providedKey) {
  const configured = PropertiesService.getScriptProperties().getProperty('ADMIN_KEY') || '';
  if (!configured) throw new Error('ADMIN_KEY belum dikonfigurasi di Script Properties GAS.');
  if (!providedKey || providedKey !== configured) throw new Error('Admin Key tidak valid.');
}

function getAdminOrders_(ss) {
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];
  ensureHeaders_(sheet, HEADERS);
  const values = sheet.getDataRange().getValues();
  const headers = values.shift().map(h => String(h).trim());
  return values.map(row => {
    const get = name => row[headers.indexOf(name)] ?? '';
    return {
      orderId: String(get('Order ID') || ''), createdAt: formatDate_(get('Created At')),
      service: String(get('Service') || ''), customerName: String(get('Customer Name') || ''),
      whatsapp: String(get('WhatsApp') || ''), package: String(get('Package') || ''),
      templateProject: String(get('Template / Project') || ''), status: String(get('Status') || ''),
      paymentStatus: String(get('Payment Status') || ''), amount: String(get('Amount') || ''),
      publicNote: String(get('Public Note') || ''), brand: String(get('Brand') || ''),
      groom: String(get('Groom') || ''), bride: String(get('Bride') || ''),
      eventDate: String(get('Event Date') || ''), referenceUrl: String(get('Reference URL') || ''),
      lastUpdated: formatDate_(get('Last Updated'))
    };
  }).filter(x => x.orderId);
}

function updateOrderById_(ss, orderId, patch) {
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet ORDERS tidak ditemukan.');
  ensureHeaders_(sheet, HEADERS);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) throw new Error('Order tidak ditemukan.');
  const headers = values[0].map(h => String(h).trim());
  const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));
  const target = String(orderId).trim().toUpperCase();
  const rowIndex = values.findIndex((r,i)=>i>0 && String(r[idx['Order ID']]||'').trim().toUpperCase()===target);
  if (rowIndex === -1) throw new Error('Order tidak ditemukan.');
  const sheetRow = rowIndex + 1;
  if (patch.status) sheet.getRange(sheetRow, idx['Status'] + 1).setValue(patch.status);
  if (patch.paymentStatus) sheet.getRange(sheetRow, idx['Payment Status'] + 1).setValue(patch.paymentStatus);
  if (patch.publicNote !== undefined) sheet.getRange(sheetRow, idx['Public Note'] + 1).setValue(patch.publicNote);
  sheet.getRange(sheetRow, idx['Last Updated'] + 1).setValue(new Date());
  return { ok: true, orderId: String(sheet.getRange(sheetRow, idx['Order ID'] + 1).getValue()) };
}

/**
 * Jalankan SATU KALI secara manual dari editor Apps Script sebagai pemilik script.
 * Fungsi ini memicu permintaan izin Google Drive dan membuat folder katalog.
 */
function setupCatalogStorage() {
  const folder = getCatalogFolder_();
  // Force Drive permission checks explicitly.
  folder.getId();
  folder.getName();
  return 'OK: folder katalog siap digunakan: ' + folder.getName() + ' (' + folder.getId() + ')';
}

/* -------------------- CATALOG CMS -------------------- */

function getCatalogSheet_(ss) {
  const sheet = ss.getSheetByName(CATALOG_SHEET_NAME) || ss.insertSheet(CATALOG_SHEET_NAME);
  ensureHeaders_(sheet, CATALOG_HEADERS);
  return sheet;
}

function doCatalogListGet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return json_({ ok: true, items: getCatalogItems_(ss, true) });
}

function doCatalogListAdminPost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return json_({ ok: true, items: getCatalogItems_(ss, false) });
}

function getCatalogItems_(ss, activeOnly) {
  const sheet = getCatalogSheet_(ss);
  if (sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values.shift().map(h => String(h).trim());
  const rows = values.map(row => {
    const get = name => row[headers.indexOf(name)] ?? '';
    const item = {
      id: String(get('ID') || ''), type: String(get('Type') || ''), slug: String(get('Slug') || ''),
      name: String(get('Name') || ''), category: String(get('Category') || ''), theme: String(get('Theme') || ''),
      desc: String(get('Description') || ''),
      image: catalogImageUrl_(String(get('Drive File ID') || '').trim(), String(get('Image URL') || '')),
      heroImage: catalogImageUrl_(String(get('Drive File ID') || '').trim(), String(get('Hero Image URL') || '')),
      demoUrl: String(get('Live URL') || ''),
      liveUrl: String(get('Live URL') || ''), active: normalizeBool_(get('Active')), sortOrder: Number(get('Sort Order') || 0),
      driveFileId: String(get('Drive File ID') || '').trim(), createdAt: formatDate_(get('Created At')), updatedAt: formatDate_(get('Updated At'))
    };
    return item;
  }).filter(x => x.id && (!activeOnly || x.active));
  rows.sort((a,b) => (a.sortOrder-b.sortOrder) || a.name.localeCompare(b.name, 'id'));
  return rows;
}

function normalizeBool_(value) {
  const v = String(value).trim().toLowerCase();
  return value === true || v === 'true' || v === '1' || v === 'yes' || v === 'ya' || v === 'aktif';
}

function doCatalogUpsertPost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  return json_({ ok: true, item: upsertCatalogItem_(payload) });
}

function doCatalogDeletePost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  const id = String(payload.id || '').trim();
  if (!id) throw new Error('ID katalog wajib diisi.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getCatalogSheet_(ss);
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(h => String(h).trim());
  const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));
  const rowIndex = values.findIndex((r,i)=>i>0 && String(r[idx['ID']]||'').trim()===id);
  if (rowIndex === -1) throw new Error('Item katalog tidak ditemukan.');
  const fileId = String(values[rowIndex][idx['Drive File ID']] || '').trim();
  if (fileId) trashDriveFile_(fileId);
  sheet.deleteRow(rowIndex + 1);
  return json_({ ok: true, id });
}

function doCatalogBulkUpsertPost_(payload) {
  requireAdmin_(String(payload.adminKey || ''));
  let items = payload.items;
  if (typeof items === 'string') {
    try { items = JSON.parse(items); } catch (_) { throw new Error('Data impor katalog tidak valid.'); }
  }
  if (!Array.isArray(items)) throw new Error('Items katalog wajib berupa array.');
  const results = items.slice(0, 200).map(item => upsertCatalogItem_(Object.assign({}, item, {adminKey: payload.adminKey, preserveImages: true})));
  return json_({ ok: true, items: results, count: results.length });
}

function upsertCatalogItem_(payload) {
  const type = String(payload.type || '').trim().toLowerCase();
  if (!ALLOWED_CATALOG_TYPES.includes(type)) throw new Error('Tipe katalog harus invitation atau website.');

  const name = String(payload.name || '').trim().slice(0, MAX.catalogName);
  if (!name) throw new Error('Nama katalog wajib diisi.');
  const slug = slugify_(String(payload.slug || name));
  const id = String(payload.id || `${type}-${slugify_(String(payload.slug || name))}`).trim();
  const category = String(payload.category || '').trim().slice(0, MAX.catalogCategory);
  const theme = String(payload.theme || (type === 'invitation' ? 'thumb-green' : 'thumb-dark')).trim().slice(0, MAX.catalogTheme);
  const desc = String(payload.desc || payload.description || '').trim().slice(0, MAX.catalogDescription);
  const liveUrl = String(payload.liveUrl || payload.demoUrl || '').trim().slice(0, MAX.catalogUrl);
  if (liveUrl && !/^https?:\/\//i.test(liveUrl) && liveUrl !== '#') throw new Error('Live/Demo URL katalog tidak valid.');
  const active = payload.active === false || String(payload.active).toLowerCase() === 'false' ? false : true;
  const sortOrder = Number.isFinite(Number(payload.sortOrder)) ? Number(payload.sortOrder) : 0;
  const now = new Date();

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getCatalogSheet_(ss);
  const values = sheet.getDataRange().getValues();
  const headers = values[0].map(h => String(h).trim());
  const idx = Object.fromEntries(headers.map((h,i)=>[h,i]));
  const existingIndex = values.findIndex((r,i)=>i>0 && String(r[idx['ID']]||'').trim()===id);

  let imageUrl = String(payload.image || payload.imageUrl || '').trim().slice(0, MAX.catalogUrl);
  let heroImage = String(payload.heroImage || payload.heroImageUrl || '').trim().slice(0, MAX.catalogUrl);
  let driveFileId = '';

  if (payload.imageData && String(payload.imageData).length > 20) {
    const uploaded = saveCatalogImage_(String(payload.imageData), String(payload.imageName || `${slug}.jpg`));
    imageUrl = uploaded.url;
    driveFileId = uploaded.id;
    if (!heroImage || String(payload.useImageAsHero) === 'true') heroImage = uploaded.url;
  } else if (existingIndex > 0) {
    driveFileId = String(values[existingIndex][idx['Drive File ID']] || '').trim();
    if (!imageUrl) imageUrl = String(values[existingIndex][idx['Image URL']] || '').trim();
    if (!heroImage) heroImage = String(values[existingIndex][idx['Hero Image URL']] || '').trim();
  }

  if (existingIndex > 0 && driveFileId && String(payload.imageData || '').length > 20) {
    const oldFileId = String(values[existingIndex][idx['Drive File ID']] || '').trim();
    if (oldFileId && oldFileId !== driveFileId) trashDriveFile_(oldFileId);
  }

  const row = [
    id, type, slug, name, category, theme, desc, imageUrl, heroImage, liveUrl,
    active, sortOrder,
    driveFileId,
    existingIndex > 0 ? values[existingIndex][idx['Created At']] : now,
    now
  ];

  if (existingIndex > 0) sheet.getRange(existingIndex + 1, 1, 1, CATALOG_HEADERS.length).setValues([row]);
  else sheet.appendRow(row);

  const publicImage = catalogImageUrl_(driveFileId, imageUrl);
  const publicHeroImage = catalogImageUrl_(driveFileId, heroImage);
  return { id, type, slug, name, category, theme, desc, image:publicImage, heroImage:publicHeroImage, demoUrl:liveUrl, liveUrl, active, sortOrder, driveFileId };
}

function catalogImageUrl_(fileId, fallbackUrl) {
  const id = String(fileId || '').trim();
  if (id) return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1600`;
  return String(fallbackUrl || '').trim();
}

function saveCatalogImage_(dataUrl, fileName) {
  if (dataUrl.length > MAX.imageData * 2) throw new Error('Gambar terlalu besar. Gunakan gambar maksimal sekitar 3 MB.');
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
  if (!m) throw new Error('Format gambar tidak didukung. Gunakan JPG, PNG, atau WEBP.');
  const bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > MAX.imageData) throw new Error('Gambar terlalu besar. Maksimal 4 MB.');

  const folder = getCatalogFolder_();
  const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
  const cleanName = `${slugify_(fileName.replace(/\.[^.]+$/, '')) || 'catalog'}-${Date.now()}.${ext}`;
  const blob = Utilities.newBlob(bytes, m[1], cleanName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const id = file.getId();
  return { id, url: catalogImageUrl_(id, '') };
}

function getCatalogFolder_() {
  try {
    const props = PropertiesService.getScriptProperties();
    const stored = props.getProperty('CATALOG_FOLDER_ID') || '';
    if (stored) {
      try { return DriveApp.getFolderById(stored); } catch (_) {}
    }
    const folder = DriveApp.createFolder('Malang Digital Catalog');
    folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    props.setProperty('CATALOG_FOLDER_ID', folder.getId());
    return folder;
  } catch (err) {
    throw new Error(
      'Google Drive belum diberi izin oleh Google Apps Script. ' +
      'Buka editor Apps Script, pilih fungsi setupCatalogStorage, klik Run, ' +
      'setujui izin Google Drive sebagai pemilik script, lalu deploy ulang Web App. ' +
      'Detail: ' + err.message
    );
  }
}

function trashDriveFile_(fileId) {
  try { DriveApp.getFileById(fileId).setTrashed(true); } catch (_) {}
}

function slugify_(value) {
  return String(value || '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX.catalogSlug) || `item-${Date.now()}`;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function jsonError_(err) {
  return json_({ ok: false, message: err && err.message ? err.message : 'Gagal memproses request.' });
}
