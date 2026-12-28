package jgnash.uifx.report;

import java.awt.print.PageFormat;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import jgnash.engine.Account;
import jgnash.engine.CurrencyNode;
import jgnash.engine.Transaction;
import jgnash.report.pdf.Report;
import jgnash.report.table.AbstractReportTableModel;
import jgnash.report.table.ColumnStyle;
import jgnash.resource.util.ResourceUtils;
import jgnash.util.NotNull;

/**
 * Memo Search Report Model
 */
public class MemoSearchReport extends Report {

    public MemoSearchReport() {
        super();
        final PageFormat pageFormat = getPageFormat();
        pageFormat.setOrientation(PageFormat.LANDSCAPE);
        setPageFormat(pageFormat);
    }

    public static class TransactionListModel extends AbstractReportTableModel {

        final CurrencyNode currencyNode;
        final String searchText;
        final List<Transaction> transactionList;
        final List<List<String>> entries = new ArrayList<>();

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

        public TransactionListModel(@NotNull final List<Transaction> transactionList, @NotNull final CurrencyNode currencyNode, @NotNull final String searchText) {
            this.transactionList = transactionList;
            this.currencyNode = currencyNode;
            this.searchText = searchText;

            for (Transaction transaction : transactionList) {
                Account mainAccount = transaction.getCommonAccount();
                boolean firstRow = true;

                for (Account account : transaction.getAccounts()) {
                    List<String> entry = new ArrayList<>();
                    BigDecimal exchangeRate;

                    if (!account.equals((Object) mainAccount)) {
                        if (firstRow) {
                            entry.add(mainAccount.toString());
                            firstRow = false;
                        } else {
                            entry.add(" \\_");
                        }
                        entry.add(account.toString());
                        String payee = transaction.getPayee();
                        String memo = transaction.getMemo(account);
                        if (memo != null && memo.length() > 0) {
                            payee = payee + " : " + memo;
                        }
                        entry.add(payee);
                        exchangeRate = (mainAccount.getCurrencyNode()).getExchangeRate(currencyNode);
                        entry.add((transaction.getAmount(mainAccount).multiply(exchangeRate)).setScale(2, RoundingMode.FLOOR).toString());
                        exchangeRate = (account.getCurrencyNode()).getExchangeRate(currencyNode);
                        entry.add((transaction.getAmount(account).multiply(exchangeRate)).setScale(2, RoundingMode.FLOOR).toString());

                        entries.add(entry);
                    }
                }
            }
        }

        @Override
        public CurrencyNode getCurrencyNode() {
            return currencyNode;
        }

        @Override
        public ColumnStyle getColumnStyle(int columnIndex) {
            return columnStyles[columnIndex];
        }

        @Override
        public Class<?> getColumnClass(int columnIndex) {
            if (columnStyles[columnIndex] == ColumnStyle.BALANCE) {
                return BigDecimal.class;
            }
            return String.class;
        }

        @Override
        public int getColumnCount() {
            return columnNames.length;
        }

        @Override
        public String getColumnName(int columnIndex) {
            return columnNames[columnIndex];
        }

        @Override
        public int getRowCount() {
            return entries.size();
        }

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

        @Override
        public String getTitle() {
            return ResourceUtils.getString("Title.MemoSearch");
        }

        @Override
        public String getSubTitle() {
            return this.searchText;
        }
    }
}
