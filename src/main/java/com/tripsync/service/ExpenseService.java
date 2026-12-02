package com.tripsync.service;

import com.tripsync.dao.ActivityDao;
import com.tripsync.dao.ExpenseDao;
import com.tripsync.dao.TripMemberDao;
import com.tripsync.model.Expense;
import com.tripsync.model.TripMember;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ExpenseService {

    private final ExpenseDao expenseDao = new ExpenseDao();
    private final TripMemberDao memberDao = new TripMemberDao();
    private final ActivityDao activityDao = new ActivityDao();
    private final TripService tripService = new TripService();

    public Expense addExpense(Expense expense, List<Long> splitAmongUserIds, long createdBy) throws SQLException {
        if (expense.getAmount() == null || expense.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Expense amount must be greater than zero");
        }
        tripService.requireMember(expense.getTripId(), createdBy);
        if (tripService.isReadOnly(expense.getTripId())) {
            throw new IllegalStateException("Trip is read-only");
        }

        long expenseId = expenseDao.create(expense);
        expense.setId(expenseId);

        List<Long> splitUsers = splitAmongUserIds != null && !splitAmongUserIds.isEmpty()
                ? splitAmongUserIds
                : memberDao.findByTripId(expense.getTripId()).stream().map(TripMember::getUserId).toList();

        if (splitUsers.isEmpty()) {
            throw new IllegalArgumentException("No members to split expense");
        }

        BigDecimal count = BigDecimal.valueOf(splitUsers.size());
        BigDecimal baseShare = expense.getAmount().divide(count, 2, RoundingMode.DOWN);
        BigDecimal remainderCents = expense.getAmount().subtract(baseShare.multiply(count));
        BigDecimal oneCent = new BigDecimal("0.01");

        for (Long userId : splitUsers) {
            BigDecimal share = baseShare;
            if (remainderCents.compareTo(BigDecimal.ZERO) > 0) {
                share = share.add(oneCent);
                remainderCents = remainderCents.subtract(oneCent);
            }
            expenseDao.addSplit(expenseId, userId, share);
        }

        activityDao.log(expense.getTripId(), createdBy, "EXPENSE_ADDED",
                "Expense \"" + expense.getTitle() + "\" added: " + expense.getAmount());
        notifyMembers(expense.getTripId(), createdBy,
                "Expense added: " + expense.getTitle() + " (" + expense.getAmount() + ")");

        tripService.checkBudgetWarning(expense.getTripId());
        return expenseDao.findById(expenseId);
    }

    public List<Expense> getExpenses(long tripId, long userId, String category, Long memberId,
                                      java.time.LocalDate from, java.time.LocalDate to) throws SQLException {
        tripService.requireMember(tripId, userId);
        return expenseDao.findByTripId(tripId, category, memberId, from, to);
    }

    private void notifyMembers(long tripId, long excludeUserId, String message) throws SQLException {
        for (TripMember member : memberDao.findByTripId(tripId)) {
            if (member.getUserId() == excludeUserId) continue;
            activityDao.createNotification(member.getUserId(), tripId, "EXPENSE_ADDED", message);
        }
    }
}
