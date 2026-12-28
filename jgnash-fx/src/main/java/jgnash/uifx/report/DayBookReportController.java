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
import java.time.LocalDate;
import java.util.Objects;
import java.util.function.Consumer;
import java.util.logging.Level;
import java.util.List;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.UUID;

import javafx.beans.value.ChangeListener;
import javafx.beans.value.WeakChangeListener;
import javafx.fxml.FXML;

import jgnash.engine.Account;
import jgnash.engine.Engine;
import jgnash.engine.EngineFactory;
import jgnash.engine.Transaction;
import jgnash.report.pdf.Report;
import jgnash.report.table.AbstractReportTableModel;
import jgnash.uifx.control.DatePickerEx;
import jgnash.uifx.report.pdf.ReportController;
import jgnash.uifx.util.JavaFXUtils;

/**
 * Day Book Report Controller
 *
 * @author Pranay Kumar 
 */
public class DayBookReportController implements ReportController {

    @FXML
    private DatePickerEx startDatePicker;

    @SuppressWarnings("FieldCanBeLocal")
    private ChangeListener<Object> changeListener;  // need to hold a reference to prevent premature collection

    private Runnable refreshRunnable = null;

    private final Report report = new DayBookReport();

    public DayBookReportController() {
        super();
    }

    @FXML
    private void initialize() {
        startDatePicker.setValue(LocalDate.now());

        changeListener = (observable, oldValue, newValue) -> handleReportRefresh();
        startDatePicker.valueProperty().addListener(new WeakChangeListener<>(changeListener));

        // boot the report generation
        JavaFXUtils.runLater(this::refreshReport);
    }

    @Override
    public void setRefreshRunnable(final Runnable runnable) {
        refreshRunnable = runnable;
    }

    @Override
    public void getReport(final Consumer<Report> reportConsumer) {
        reportConsumer.accept(report);
    }

    private void handleReportRefresh() {
        refreshReport();
    }

    /**
     * Forces a refresh/rebuild of the report
     */
    @Override
    public void refreshReport() {
        // send notification the report has been updated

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

        final List<Account> accountList = engine.getAccountList();
        final HashSet<UUID> UUIDs = new HashSet<>();

        LocalDate date = startDatePicker.getValue();
        for (Account account: accountList) {
            List<Transaction> transactionList = account.getTransactions(date,date);
            for (Transaction transaction: transactionList) {
                UUIDs.add(transaction.getUuid());
            }
        }

        List<Transaction> transactionList = new ArrayList<>();
        for (UUID uuid: UUIDs) {
            transactionList.add(engine.getTransactionByUuid(uuid));
        }

        return new DayBookReport.TransactionListModel(transactionList, engine.getDefaultCurrency(),date);
    }
}
