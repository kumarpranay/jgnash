// calculates the tax thus for in Hong Kong

var LocalDate = Packages.java.time.LocalDate;
var EngineFactory = Packages.jgnash.engine.EngineFactory;

function debug(message) {   // helper function to print messages to the console
    Java.type("java.lang.System").out["println(String)"](message);
}

var Console = Java.type("jgnash.uifx.views.main.ConsoleDialogController");

//show the console dialog to see the debug information
Console.show();

// this is how to get the default Engine instance
var engine = EngineFactory.getEngine(EngineFactory.DEFAULT);

if (engine !== null) {
    var hksalary = 0;
    var bonus = 0;
    var mpf = 0;
    var apartment = 0;
    var tvc = 0;
    var trc = 0;

    // for relevant accounts get income so far
    var now = LocalDate.now();
    //now = LocalDate.of(2021,3,31);
    var yearStart = now.withMonth(4).withDayOfMonth(1);
    if ( yearStart.isAfter(now) ) {
        yearStart = yearStart.minusYears(1);
    }
    debug("Start Date: " + yearStart.toString());
    debug("Last  Date: " + now.toString() + "\n");

    var accounts = engine.getAccountList();
    for (var i = 0; i < accounts.size(); i++) {
        var account = accounts.get(i);

        if (account.getName() == "HK Salary"){
            hksalary = account.getBalance(yearStart, now) * -1.0; //income is -ve
            debug("HK Salary   : " + String(hksalary));
        }
        if (account.getName() == "BonusGDC"){
            bonus = account.getBalance(yearStart, now) * -1.0; //income is -ve
            debug("Bonus       : " + String(bonus));
        }
        if (account.getName() == "Apartment"){
            apartment = account.getBalance(yearStart, now);
            debug("Apartment   : " + String(apartment));
        }
        if (account.getName() == "MPF"){
            mpf = account.getBalance(yearStart, now) * -0.5; //half contribution from self, income is -ve
            debug("MPF         : " + String(mpf));
        }
        if (account.getName() == "TVC MPF Pranay"){
            tvc = account.getBalance(yearStart, now);
            debug("TVC         : " + String(tvc));
        }
        if (account.getName() == "TRC Pranay HK"){
            trc = account.getBalance();
            debug("Tax Reserve : " + String(trc));
        }
    }

    debug("");

    //calculate tax
    var income = hksalary + bonus + mpf;
    debug("Income   : " + String(income));

    var residence = income * 0.1; //10% of income
    if ( apartment < residence ) {
        residence = apartment;
    }  
    debug("Residence: " + String(residence));
    
    var netincome = income + residence - mpf - tvc;
    var netchargeable = netincome - 132000 - 120000;
    debug("Chargeable: " + String(netchargeable));

    //progressive (assuming min HK$200K income)
    var progTax = 16000 + ( (netchargeable - 200000) * 0.17 );
    var stanTax = netincome * 0.15;
    var tax = Math.min(progTax, stanTax);
    debug("Tax       : " + String(tax) + "\n");

    //find out the topup needed
    var topup = tax - trc;
    debug("Topup     : " + String(topup) + "\n");

} else {

    debug("Could not initialize Engine");

}


