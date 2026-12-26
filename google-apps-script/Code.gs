/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  Monil & Steffi — RSVP backend (Google Apps Script)
 *
 *  Stores RSVPs from the wedding website in this Google Sheet.
 *  Full setup steps: README.md → "Google Sheets RSVP setup".
 *
 *  Quick version:
 *   1. Create a Google Sheet → Extensions → Apps Script → paste this file.
 *   2. Run `setup` once (authorise when asked).
 *   3. Deploy → New deployment → Web app
 *        Execute as: Me        Who has access: Anyone
 *   4. Copy the Web app URL (ends with /exec) into VITE_RSVP_ENDPOINT.
 *
 *  Columns: Timestamp | Guest Name | Attendance | Number of Guests | Message | Invited By
 *  ("Invited By" says which invitation the guest replied from: the groom's
 *  family's link, the bride's family's link, either family's link to the
 *  evening alone: the groom's Sangeet & Reception or the bride's Sangeet,
 *  or the bride's family's link to the Wedding on 24 January alone.)
 *
 *  Already set up an earlier version? Paste this file in, then
 *  Deploy → Manage deployments → edit → Version: New version → Deploy.
 *  The "Invited By" header is added to your existing sheet automatically.
 *
 *  No credentials leave this script. It only appends rows to this one sheet;
 *  it never reads or returns existing responses.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const SHEET_NAME = 'RSVPs';
const HEADERS = ['Timestamp', 'Guest Name', 'Attendance', 'Number of Guests', 'Message', 'Invited By'];
const TIME_ZONE = 'Asia/Kolkata';
const LIMITS = { name: 80, message: 600, guests: 10 };
const ATTENDANCE = { accept: 'Joyfully Accept', decline: 'Regretfully Decline' };
const SIDES = {
  groom: "Groom's Family",
  bride: "Bride's Family",
  reception: "Groom's Family · Sangeet & Reception",
  brideReception: "Bride's Family · Sangeet",
  brideWedding: "Bride's Family · Wedding",
};

/** Receives an RSVP (form-encoded POST from the website). */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const p = (e && e.parameter) || {};

    // Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
    if (p.website) return json_({ result: 'success' });

    const name = clean_(p.name, LIMITS.name);
    const attendance = ATTENDANCE[p.attendance] || '';
    if (name.length < 2) return json_({ result: 'error', error: 'Please enter your name.' });
    if (!attendance) return json_({ result: 'error', error: 'Please let us know if you will be joining us.' });

    let guests = 0;
    if (attendance === ATTENDANCE.accept) {
      guests = parseInt(p.guests, 10);
      if (!(guests >= 1 && guests <= LIMITS.guests)) {
        return json_({ result: 'error', error: 'Please enter a number of guests between 1 and ' + LIMITS.guests + '.' });
      }
    }
    const message = clean_(p.message, LIMITS.message);
    const invitedBy = SIDES[p.side] || '';

    getSheet_().appendRow([new Date(), name, attendance, guests, message, invitedBy]);
    return json_({ result: 'success' });
  } catch (err) {
    console.error(err);
    return json_({ result: 'error', error: 'We could not save your RSVP just now. Please try again in a moment.' });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignored) {}
  }
}

/** Visiting the web-app URL in a browser shows that the endpoint is live. */
function doGet() {
  return json_({ result: 'ok', message: 'Monil & Steffi RSVP endpoint is running.' });
}

/** Run once from the editor: sets the time zone and creates the RSVP sheet. */
function setup() {
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetTimeZone(TIME_ZONE);
  getSheet_();
}

/* ─── helpers ─────────────────────────────────────────────────────────────── */

function getSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F2E7D5').setFontColor('#641F32');
    sheet.getRange('A:A').setNumberFormat('dd mmm yyyy, hh:mm am/pm');
    sheet.setColumnWidths(1, 1, 180);
    sheet.setColumnWidths(2, 1, 220);
    sheet.setColumnWidths(3, 1, 170);
    sheet.setColumnWidths(4, 1, 140);
    sheet.setColumnWidths(5, 1, 420);
    sheet.setColumnWidths(6, 1, 150);
  } else if (sheet.getRange(1, HEADERS.length).getValue() === '') {
    // A sheet made by an earlier version: add the newer header cell(s).
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F2E7D5').setFontColor('#641F32');
  }
  return sheet;
}

/** Trim, cap the length and neutralise spreadsheet formulas (=, +, -, @). */
function clean_(value, max) {
  let text = String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}

function json_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
