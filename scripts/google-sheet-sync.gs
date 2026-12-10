/**
 * Leads sheet: the website posts every form submission here, and the meeting details when a call is booked.
 * Paste into the sheet's Extensions → Apps Script and deploy as a web app (setup: README).
 *
 * Script property (Project Settings → Script properties):
 *   SHEET_WEBHOOK_TOKEN  a long random string; the same value goes in Vercel as SHEET_WEBHOOK_TOKEN
 */

const HEADERS = ['Submitted (IST)', 'Name', 'Company', 'Email', 'Phone', 'AI call consent', 'Meeting (Eastern Time)', 'Meeting link', 'Lead ID'];
const SHEET_GID = 0; // the tab in the sheet URL: ...#gid=0
const ID_COLUMN = 9; // column I, "Lead ID"

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply('error: invalid JSON');
  }
  if (!data.token || data.token !== PropertiesService.getScriptProperties().getProperty('SHEET_WEBHOOK_TOKEN')) {
    return reply('error: forbidden');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // two submissions at once must not write the same row
  try {
    const sheet = SpreadsheetApp.getActive().getSheets().find((s) => s.getSheetId() === SHEET_GID);
    if (!sheet.getRange(1, 1).getValue()) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    if (data.action === 'add') {
      sheet.appendRow(
        [
          formatTime(data.submittedAt, 'Asia/Kolkata'),
          data.fullName,
          data.company,
          data.email,
          data.phone,
          data.callConsent ? 'Yes' : 'No',
          '',
          '',
          data.id,
        ].map(asText),
      );
      return reply('ok');
    }

    if (data.action === 'meeting') {
      const match = sheet.getRange(1, ID_COLUMN, sheet.getLastRow(), 1).createTextFinder(data.id).matchEntireCell(true).findNext();
      if (!match) return reply('error: lead ' + data.id + ' not found');
      sheet.getRange(match.getRow(), 7, 1, 2).setValues([[formatTime(data.meetingStart, 'America/New_York'), asText(data.meetingLink)]]);
      return reply('ok');
    }

    return reply('error: unknown action');
  } finally {
    lock.releaseLock();
  }
}

const reply = (text) => ContentService.createTextOutput(text);

const formatTime = (iso, tz) => Utilities.formatDate(new Date(iso), tz, 'MMM d, yyyy h:mm a');

/**
 * A leading apostrophe makes Sheets show text as typed. Without it, a visitor could type a formula
 * (=IMPORTXML(...)) as their name or company and the sheet would run it; it also keeps +1555… phones as text.
 */
const asText = (v) => (typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v);
