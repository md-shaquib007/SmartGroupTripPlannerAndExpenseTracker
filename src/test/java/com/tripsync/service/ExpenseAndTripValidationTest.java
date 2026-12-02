package com.tripsync.service;

import com.tripsync.dao.ActivityDao;
import com.tripsync.dao.ExpenseDao;
import com.tripsync.dao.TripDao;
import com.tripsync.dao.TripMemberDao;
import com.tripsync.model.Expense;
import com.tripsync.model.Trip;
import com.tripsync.model.TripMember;
import com.tripsync.util.JsonUtil;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.junit.jupiter.MockitoExtension;

import java.lang.reflect.Field;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExpenseAndTripValidationTest {

    private static void setField(Object target, String name, Object value) throws Exception {
        Field f = target.getClass().getDeclaredField(name);
        f.setAccessible(true);
        f.set(target, value);
    }

    @Test
    @DisplayName("ExpenseService equal split distributes remainder pennies without losing money")
    void testEqualSplitRemainderPennies() throws Exception {
        ExpenseDao expenseDao = mock(ExpenseDao.class);
        TripMemberDao memberDao = mock(TripMemberDao.class);
        ActivityDao activityDao = mock(ActivityDao.class);
        TripService tripService = mock(TripService.class);

        ExpenseService service = new ExpenseService();
        setField(service, "expenseDao", expenseDao);
        setField(service, "memberDao", memberDao);
        setField(service, "activityDao", activityDao);
        setField(service, "tripService", tripService);

        when(tripService.isReadOnly(1L)).thenReturn(false);
        when(expenseDao.create(any(Expense.class))).thenReturn(99L);
        when(expenseDao.findById(99L)).thenReturn(new Expense());
        when(memberDao.findByTripId(1L)).thenReturn(List.of());

        Expense exp = new Expense();
        exp.setTripId(1L);
        exp.setTitle("Group Dinner");
        exp.setAmount(new BigDecimal("100.00"));
        exp.setExpenseDate(LocalDate.now());

        service.addExpense(exp, List.of(10L, 20L, 30L), 10L);

        ArgumentCaptor<BigDecimal> shareCaptor = ArgumentCaptor.forClass(BigDecimal.class);
        verify(expenseDao, times(3)).addSplit(eq(99L), anyLong(), shareCaptor.capture());

        List<BigDecimal> shares = shareCaptor.getAllValues();
        BigDecimal total = shares.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        assertEquals(new BigDecimal("100.00"), total);
        assertEquals(new BigDecimal("33.34"), shares.get(0));
        assertEquals(new BigDecimal("33.33"), shares.get(1));
        assertEquals(new BigDecimal("33.33"), shares.get(2));
    }

    @Test
    @DisplayName("ExpenseService rejects zero or negative amount")
    void testRejectsNonPositiveExpenseAmount() {
        ExpenseService service = new ExpenseService();
        Expense exp = new Expense();
        exp.setTripId(1L);
        exp.setAmount(new BigDecimal("-5.00"));
        assertThrows(IllegalArgumentException.class, () -> service.addExpense(exp, List.of(1L), 1L));
    }

    @Test
    @DisplayName("TripService rejects CO_LEADER when strict leader privilege is required")
    void testCoLeaderCannotPerformStrictLeaderAction() throws Exception {
        TripDao tripDao = mock(TripDao.class);
        TripMemberDao memberDao = mock(TripMemberDao.class);
        ActivityDao activityDao = mock(ActivityDao.class);
        ExpenseDao expenseDao = mock(ExpenseDao.class);

        TripService tripService = new TripService();
        setField(tripService, "tripDao", tripDao);
        setField(tripService, "memberDao", memberDao);
        setField(tripService, "activityDao", activityDao);
        setField(tripService, "expenseDao", expenseDao);

        TripMember coLeader = new TripMember();
        coLeader.setRole(TripMember.MemberRole.CO_LEADER);
        when(memberDao.findMember(5L, 22L)).thenReturn(coLeader);

        assertThrows(SecurityException.class,
                () -> tripService.removeMember(5L, 33L, 22L));

        TripMember leader = new TripMember();
        leader.setRole(TripMember.MemberRole.LEADER);
        when(memberDao.findMember(5L, 11L)).thenReturn(leader);
        assertDoesNotThrow(() -> tripService.removeMember(5L, 33L, 11L));
    }

    @Test
    @DisplayName("JsonUtil converts malformed JSON payloads into IllegalArgumentException")
    void testJsonUtilMalformedInput() {
        assertThrows(IllegalArgumentException.class,
                () -> JsonUtil.parseBody("{broken-json"));
    }
}
