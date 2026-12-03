function doPost(e) {
  var event = e && e.parameter && e.parameter.event;
  if (event !== 'page_view' && event !== 'id_download') {
    return json_({ error: 'Unsupported event' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getSheetByName('Daily Stats');
    if (!sheet) {
      sheet = spreadsheet.insertSheet('Daily Stats');
    }

    if (sheet.getLastRow() === 0) {
      sheet.getRange('A:A').setNumberFormat('@');
      sheet.appendRow(['Date', 'Page views', 'IDs generated']);
    }

    var today = Utilities.formatDate(
      new Date(),
      spreadsheet.getSpreadsheetTimeZone(),
      'yyyy-MM-dd'
    );
    var lastRow = sheet.getLastRow();
    var dates = lastRow > 1
      ? sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues()
      : [];
    var row = -1;
    for (var i = dates.length - 1; i >= 0; i--) {
      if (dates[i][0] === today) {
        row = i + 2;
        break;
      }
    }

    if (row === -1) {
      sheet.appendRow([today, 0, 0]);
      row = sheet.getLastRow();
    }

    var column = event === 'page_view' ? 2 : 3;
    var count = Number(sheet.getRange(row, column).getValue()) || 0;
    sheet.getRange(row, column).setValue(count + 1);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
