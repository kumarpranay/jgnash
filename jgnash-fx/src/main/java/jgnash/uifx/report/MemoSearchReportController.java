/*
 * jGnash, a personal finance application
 * Copyright (C) 2001-2020 Craig Cavanaugh
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 *  This program is distributed in the hope that it will be useful,
 *  but WITHOUT ANY WARRANTY; without even the implied warranty of
 *  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *  GNU General Public License for more details.
 *
 *  You should have received a copy of the GNU General Public License
 *  along with this program.  If not, see <http://www.gnu.org/licenses/>.
 */
package jgnash.uifx.report;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.function.Consumer;

import javafx.fxml.FXML;
import javafx.scene.control.TextField;

import jgnash.engine.Account;
import jgnash.engine.Engine;
import jgnash.engine.EngineFactory;
import jgnash.engine.Transaction;
import jgnash.report.pdf.Report;
import jgnash.report.table.AbstractReportTableModel;
import jgnash.uifx.report.pdf.ReportController;
import jgnash.uifx.util.JavaFXUtils;

/**
 * Memo Search Report Controller
 */
public class MemoSearchReportController implements ReportController {

    @FXML
    private TextField memoSearchField;

    private Runnable refreshRunnable = null;

    private final Report report = new MemoSearchReport();

    public MemoSearchReportController() {
        super();
    }

    @FXML
    private void initialize() {
        memoSearchField.setText("");

        // boot the report generation
        JavaFXUtils.runLater(this::refreshReport);
    }

    @FXML
    private void handleSearchAction() {
        refreshReport();
    }

    @Override
    public void setRefreshRunnable(final Runnable runnable) {
        refreshRunnable = runnable;
    }

    @Override
    public void getReport(final Consumer<Report> reportConsumer) {
        reportConsumer.accept(report);
    }

    /**
     * Forces a refresh/rebuild of the report
     */
    @Override
    public void refreshReport() {
        report.clearReport();
        try {
            report.addTable(createReportModel());
        } catch (IOException e) {
            e.printStackTrace();
        }

        if (refreshRunnable != null) {
            refreshRunnable.run();
        }
    }

    @Override
    public AbstractReportTableModel createReportModel() {
        final Engine engine = EngineFactory.getEngine(EngineFactory.DEFAULT);
        Objects.requireNonNull(engine);

        final String searchText = memoSearchField.getText();
        final List<Transaction> matchingTransactions = new ArrayList<>();

        if (searchText != null && !searchText.isEmpty()) {
            final String lowerSearchText = searchText.toLowerCase(Locale.ROOT);

            for (Transaction transaction : engine.getTransactions()) {
                for (Account account : transaction.getAccounts()) {
                    final String memo = transaction.getMemo(account);
                    if (memo != null && memo.toLowerCase(Locale.ROOT).contains(lowerSearchText)) {
                        matchingTransactions.add(transaction);
                        break;
                    }
                }
            }
        }

        return new MemoSearchReport.TransactionListModel(matchingTransactions, engine.getDefaultCurrency(),
                searchText != null ? searchText : "");
    }
}
