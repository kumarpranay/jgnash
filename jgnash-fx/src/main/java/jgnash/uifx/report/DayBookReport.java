package jgnash.uifx.report;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.MessageFormat;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.UUID;

import com.sun.xml.fastinfoset.stax.events.ProcessingInstructionEvent;
import jgnash.engine.Account;
import jgnash.engine.Comparators;
import jgnash.engine.CurrencyNode;
import jgnash.engine.Transaction;
import jgnash.report.pdf.Report;
import jgnash.report.table.AbstractReportTableModel;
import jgnash.report.table.ColumnStyle;
import jgnash.resource.util.ResourceUtils;
import jgnash.time.DateUtils;
import jgnash.util.NotNull;

/**
 * Day Book Report Model
 *
 * @author Pranay Kumar 
 */
public class DayBookReport extends Report {

    public static class TransactionListModel extends AbstractReportTableModel {

        final CurrencyNode currencyNode;
        LocalDate date = LocalDate.now();
        final List<Transaction> transactionList;
        final List<List<String>> entries = new ArrayList<List<String>>();

        final String[] columnNames = new String[] {
                ResourceUtils.getString("Column.Account"),
                ResourceUtils.getString("Column.Account"),
                ResourceUtils.getString("Column.Payee"),
                ResourceUtils.getString("Column.Amount"),
                ResourceUtils.getString("Column.Amount")
        };

        private final ColumnStyle[] columnStyles = new ColumnStyle[] {
                ColumnStyle.STRING,
                ColumnStyle.STRING,
                ColumnStyle.STRING,
                ColumnStyle.BALANCE,
                ColumnStyle.BALANCE
        };

        public TransactionListModel(@NotNull final List<Transaction> transactionList, @NotNull final CurrencyNode currencyNode, @NotNull final LocalDate date) {
            this.transactionList = transactionList;
            this.currencyNode = currencyNode;
            this.date = date;

            //print
            //Logger.getLogger(DayBookReport.class.getName()).info("########Start#######");
            for (Transaction transaction: transactionList) {

                Account mainAccount = transaction.getCommonAccount();
                boolean firstRow = true;

                for(Account account: transaction.getAccounts()) {
                    List<String> entry = new ArrayList<>();
                    BigDecimal exchangeRate;

                    if(!account.equals((Object)mainAccount)) {
                        if (firstRow) {
                            entry.add(mainAccount.toString());
                            firstRow = false;
                        } else {
                            entry.add(" \\_");
                        }
                        entry.add(account.toString());
                        String payee = transaction.getPayee();
                        String memo = transaction.getMemo(account);
                        if ( memo != null && memo.length() > 0 ) {
                            payee = payee + " : " + memo;
                        }
                        entry.add(payee);
                        exchangeRate = (mainAccount.getCurrencyNode()).getExchangeRate(currencyNode);
                        entry.add((transaction.getAmount(mainAccount).multiply(exchangeRate)).setScale(2, RoundingMode.FLOOR).toString());
                        exchangeRate = (account.getCurrencyNode()).getExchangeRate(currencyNode);
                        entry.add((transaction.getAmount(account).multiply(exchangeRate)).setScale(2, RoundingMode.FLOOR).toString());

                        entries.add(entry);
                        //Logger.getLogger(DayBookReport.class.getName()).info(entry.toString());
                    }
                }

            }
            //Logger.getLogger(DayBookReport.class.getName()).info("########Done#######");
        }

        @Override
        public CurrencyNode getCurrencyNode() {
            return currencyNode;
        }

        /**
         * Returns the formatting style for the values in the column.
         *
         * @param columnIndex the index of the column
         * @return the common {@code ColumnStyle} of the object values for the column
         */
        @Override
        public ColumnStyle getColumnStyle(int columnIndex) {
            return columnStyles[columnIndex];
        }

        /**
         * Returns the column class for the values in the column.
         *
         * @param columnIndex the index of the column
         * @return the common  class of the object values in the model.
         */
        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (columnStyles[columnIndex] == ColumnStyle.BALANCE) {
                return BigDecimal.class;
            }
            return String.class;
        }

        /**
         * Returns the column count in the model.
         *
         * @return the number of columns in the model
         * @see #getRowCount
         */
        @Override
        public int getColumnCount() {
            return columnNames.length;
        }

        /**
         * Returns column name at {@code columnIndex}.
         *
         * @param columnIndex the index of the column
         * @return the name of the column
         */
        @Override
        public String getColumnName(int columnIndex) {
            return columnNames[columnIndex];
        }

        /**
         * Returns the row count in the model.
         *
         * @return the number of rows in the model
         * @see #getColumnCount
         */
        @Override
        public int getRowCount() {
            return entries.size();
        }

        /**
         * Returns the value at {@code columnIndex} and {@code rowIndex}.
         *
         * @param rowIndex    the row whose value is to be queried
         * @param columnIndex the column whose value is to be queried
         * @return the value Object at the specified cell
         */
        @Override
        public Object getValueAt(int rowIndex, int columnIndex) {
            final String value = entries.get(rowIndex).get(columnIndex);
            if (columnStyles[columnIndex] == ColumnStyle.BALANCE) {
                return new BigDecimal(value);
            }
            return value;
        }

        @Override
        public boolean isColumnFixedWidth(final int columnIndex) {
            return (columnIndex != 2);
        }

        /**
         * Returns the title for the Report
         *
         * @return the report title
         */
        @Override
        public String getTitle() {
            return ResourceUtils.getString("Title.DayBook");
        }

        /**
         * Returns the subtitle for the Report
         *
         * @return the report title
         */
        @Override
        public String getSubTitle() {
            final MessageFormat format = new MessageFormat(rb.getString("Pattern.Date"));
            return format.format(new Object[]{DateUtils.asDate(this.date)});
        }
    }
}
