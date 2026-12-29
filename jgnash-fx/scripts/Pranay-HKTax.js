// calculates the tax thus for in Hong Kong

var LocalDate = Packages.java.time.LocalDate;
var Month = Packages.java.time.Month;
var YearMonth = Packages.java.time.YearMonth;
var DateTimeFormatter = Packages.java.time.format.DateTimeFormatter;
var Locale = Packages.java.util.Locale;
var EngineFactory = Packages.jgnash.engine.EngineFactory;
var ArrayList = Java.type("java.util.ArrayList");
var ChoiceDialog = Java.type("javafx.scene.control.ChoiceDialog");
var TextInputDialog = Java.type("javafx.scene.control.TextInputDialog");
var FileChooser = Java.type("javafx.stage.FileChooser");
var ExtensionFilter = Java.type("javafx.stage.FileChooser.ExtensionFilter");
var File = Java.type("java.io.File");
var FileOutputStream = Java.type("java.io.FileOutputStream");
var ZipOutputStream = Java.type("java.util.zip.ZipOutputStream");
var ZipEntry = Java.type("java.util.zip.ZipEntry");
var StandardCharsets = Java.type("java.nio.charset.StandardCharsets");
var MainView = Java.type("jgnash.uifx.views.main.MainView");

function debug(message) {   // helper function to print messages to the console
    Java.type("java.lang.System").out["println(String)"](message);
}

function escapeXml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function writeZipEntry(zos, name, content) {
    var entry = new ZipEntry(name);
    zos.putNextEntry(entry);
    var bytes = new java.lang.String(content).getBytes(StandardCharsets.UTF_8);
    zos.write(bytes, 0, bytes.length);
    zos.closeEntry();
}

function writeXlsx(file, rows) {
    var contentTypes =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        '</Types>';

    var rels =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
        '</Relationships>';

    var workbook =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheets><sheet name="HK Tax" sheetId="1" r:id="rId1"/></sheets>' +
        '</workbook>';

    var workbookRels =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
        '</Relationships>';

    var styles =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<numFmts count="1">' +
        '<numFmt numFmtId="164" formatCode="#,##0.00"/>' +
        '</numFmts>' +
        '<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>' +
        '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
        '<cellXfs count="2">' +
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
        '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
        '</cellXfs>' +
        '</styleSheet>';

    var sheetData = '<sheetData>';
    for (var r = 0; r < rows.length; r++) {
        var rowNum = r + 1;
        var row = rows[r];
        sheetData += '<row r="' + rowNum + '">';
        for (var c = 0; c < row.length; c++) {
            var colLetter = String.fromCharCode(65 + c);
            var cellRef = colLetter + rowNum;
            var val = row[c];
            if (typeof val === "number" && !isNaN(val)) {
                var styleAttr = (c >= 1 && rowNum >= 4) ? ' s="1"' : '';
                sheetData += '<c r="' + cellRef + '"' + styleAttr + '><v>' + val + '</v></c>';
            } else if (val !== null && val !== undefined) {
                sheetData += '<c r="' + cellRef + '" t="inlineStr"><is><t>' + escapeXml(val) + '</t></is></c>';
            }
        }
        sheetData += '</row>';
        debug(row);
    }
    sheetData += '</sheetData>';

    var sheet =
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
        '<cols>' +
        '<col min="1" max="1" width="22" customWidth="1"/>' +
        '<col min="2" max="2" width="18" customWidth="1"/>' +
        '</cols>' +
        sheetData +
        '</worksheet>';

    var fos = new FileOutputStream(file);
    var zos = new ZipOutputStream(fos);
    try {
        writeZipEntry(zos, "[Content_Types].xml", contentTypes);
        writeZipEntry(zos, "_rels/.rels", rels);
        writeZipEntry(zos, "xl/workbook.xml", workbook);
        writeZipEntry(zos, "xl/_rels/workbook.xml.rels", workbookRels);
        writeZipEntry(zos, "xl/styles.xml", styles);
        writeZipEntry(zos, "xl/worksheets/sheet1.xml", sheet);
    } finally {
        zos.close();
        fos.close();
    }
}

function promptAmount(title, headerText) {
    var dialog = new TextInputDialog("0");
    dialog.setTitle(title);
    dialog.setHeaderText(headerText);
    dialog.setContentText("Amount:");
    var result = dialog.showAndWait();
    if (result.isPresent()) {
        var parsed = parseFloat(String(result.get()).replace(/,/g, "").trim());
        if (!isNaN(parsed)) {
            return parsed;
        }
    }
    return 0;
}

function promptFinancialYear(defaultStartYear) {
    var choices = new ArrayList();
    for (var y = defaultStartYear + 1; y >= defaultStartYear - 10; y--) {
        choices.add(y + "-" + (y + 1));
    }
    var defaultChoice = defaultStartYear + "-" + (defaultStartYear + 1);
    var dialog = new ChoiceDialog(defaultChoice, choices);
    dialog.setTitle("HK Tax - Financial Year");
    dialog.setHeaderText("Select the financial year (1 Apr - 31 Mar)");
    dialog.setContentText("Financial Year:");
    var result = dialog.showAndWait();
    if (!result.isPresent()) {
        return null;
    }
    return String(result.get());
}

function promptSaveFile(defaultFileName) {
    var chooser = new FileChooser();
    chooser.setTitle("Save HK Tax Calculation");
    chooser.setInitialFileName(defaultFileName);
    chooser.getExtensionFilters().add(new ExtensionFilter("Excel Files (*.xlsx)", "*.xlsx"));
    var file = chooser.showSaveDialog(MainView.getPrimaryStage());
    if (file === null) {
        return null;
    }
    if (!file.getName().toLowerCase().endsWith(".xlsx")) {
        file = new File(file.getAbsolutePath() + ".xlsx");
    }
    return file;
}


// this is how to get the default Engine instance
var engine = EngineFactory.getEngine(EngineFactory.DEFAULT);

if (engine !== null) {
    var hksalary = 0;
    var bonus = 0;
    var mpf = 0;
    var apartment = 0;
    var tvc = 0;
    var trc = 0;

    // determine default financial year (1-Apr before now to following 31-Mar)
    var now = LocalDate.now();
    var defaultYearStart = now.withMonth(4).withDayOfMonth(1);
    if (defaultYearStart.isAfter(now)) {
        defaultYearStart = defaultYearStart.minusYears(1);
    }

    var selectedFY = promptFinancialYear(defaultYearStart.getYear());
    if (selectedFY !== null) {
        var selectedStartYear = parseInt(selectedFY.split("-")[0], 10);
        var yearStart = LocalDate.of(selectedStartYear, 4, 1);
        var yearEnd = LocalDate.of(selectedStartYear + 1, 3, 31);

        var rows = [];

        //rows.push(["Financial Year", selectedFY]);
        rows.push(["Start Date", yearStart.toString()]);
        rows.push(["End Date", yearEnd.toString()]);
        rows.push(["", ""]);

        var accounts = engine.getAccountList();

        //get the accounts we need to make a compenation table
        var salaryAC;
        var bonusAC;
        var housingAC;
        var mpfAC;

        for (var i = 0; i < accounts.size(); i++) {
            var account = accounts.get(i);

            if (account.getName() == "HK Salary"){
                salaryAC = account;
                hksalary = Number(account.getBalance(yearStart, yearEnd)) * -1.0; //income is -ve
            }
            if (account.getName() == "BonusGDC"){
                bonusAC = account;
                bonus = Number(account.getBalance(yearStart, yearEnd)) * -1.0; //income is -ve
            }
            if (account.getName() == "Apartment"){
                housingAC = account;
                apartment = Number(account.getBalance(yearStart, yearEnd));
            }
            if (account.getName() == "MPF"){
                mpfAC = account;
                mpf = Number(account.getBalance(yearStart, yearEnd)) * -0.5; //half contribution from self, income is -ve
            }
            if (account.getName() == "TVC MPF Pranay"){
                tvc = Number(account.getBalance(yearStart, yearEnd));
            }
            if (account.getName() == "TRC Pranay HK"){
                trc = Number(account.getBalance());
            }
        }

        //generate compensation page
        var startMonth = YearMonth.of(selectedStartYear, Month.APRIL);

        for (var i = 0; i < 12; i++) {
            var current = startMonth.plusMonths(i); 
            var firstDay = current.atDay(1);
            var lastDay = current.atEndOfMonth();    
            var formatter = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);
         
            rows.push([
             firstDay.format(formatter),
             ( Number(salaryAC.getBalance(firstDay,lastDay)) + (Number(mpfAC.getBalance(firstDay,lastDay))/2.0) ) * -1.0,
             Number(bonusAC.getBalance(firstDay,lastDay)),
             Number(housingAC.getBalance(firstDay,lastDay))
            ]);
        }
        rows.push(["",hksalary + mpf,bonus,apartment]);
        rows.push(["", ""]);

        //calculate tax
        var income = hksalary + bonus + mpf;
        rows.push(["Income", income]);

        var residence = income * 0.1; //10% of income
        if ( apartment < residence ) {
            residence = apartment;
        }
        rows.push(["Residence", residence]);

        var compensation = income + residence;
        rows.push(["Total Compensation", compensation]);

        //deductions
        rows.push(["", ""]);
        rows.push(["Deductions:", ""]);
        rows.push(["MPF", mpf]);
        rows.push(["TVC", tvc]);
    
        var domesticRents = 100000;
        if (selectedStartYear >= 2026 ) {
            domesticRents = 0; //bought a house
        } else if (selectedStartYear = 2025 ) {
            domesticRents = 98656; //some days we owned a house
        }
        rows.push(["Domestic Rents", domesticRents]);

        //soleProprietorship loss
        var soleProprietorshipLoss = promptAmount(
            "HK Tax - Sole Proprietorship Deduction",
            "Enter deductions allowed for sole proprietorship"
        );
        rows.push(["Sole Proprietorship Loss", soleProprietorshipLoss]);

        //from year 2026 should get mortagage deductions
        var homeloan = 0;
        if (selectedStartYear >= 2026 ) {
            homeloan = promptAmount(
                "HK Tax - Home Loan Deduction",
                "Enter total Home Loan paid this FY"
            );
        }
        rows.push(["Home Loan (not used yet)", homeloan]);

        var reducedIncome = compensation - mpf  - tvc - domesticRents - soleProprietorshipLoss;
        rows.push(["Reduced Income", reducedIncome]);
        //end deductions
        rows.push(["", ""]);

        //standard deductions
        rows.push(["Basic Allowance", 132000]);
        rows.push(["Child", 130000]);
        var netchargeable = reducedIncome - 132000 - 130000;
        rows.push(["Net Chargeable", netchargeable]);
        rows.push(["", ""]);

        //tax reduction cap
        var taxReduction = promptAmount(
            "HK Tax Reduction Cap",
            "Enter tax reduction cap for FY " + selectedFY
        );

        //progressive (assuming min HK$200K income)
        var progTax = 16000 + ( (netchargeable - 200000) * 0.17 );
        rows.push(["Progressive Tax", progTax]);
        rows.push(["Less deduction", taxReduction]);
        rows.push(["Tax thereon", progTax - taxReduction]);
        rows.push(["", ""]);

        var stanTax = reducedIncome * 0.15;
        rows.push(["Standard Tax", stanTax]);
        rows.push(["Less deduction", taxReduction]);
        rows.push(["Tax thereon", stanTax - taxReduction]);
        rows.push(["", ""]);

        var tax = Math.min(progTax - taxReduction, stanTax - taxReduction);
        rows.push(["Tax payable", tax]);
        rows.push(["", ""]);

        //find out the topup needed
        var topup = tax - trc;
        rows.push(["Tax Reserve", trc]);
        rows.push(["Topup", topup]);

        // prompt user for save path and write Excel (.xlsx) file
        var saveFile = promptSaveFile("HKTax-" + selectedFY + ".xlsx");
        if (saveFile !== null) {
            writeXlsx(saveFile, rows);
            debug("Saved Excel file to: " + saveFile.getAbsolutePath());
        } else {
            debug("Excel export cancelled.");
        }
    } else {
        debug("Cancelled by user.");
    }
} else {
    debug("Could not initialize Engine");
}
