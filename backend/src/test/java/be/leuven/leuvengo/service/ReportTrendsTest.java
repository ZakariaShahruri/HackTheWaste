package be.leuven.leuvengo.service;

import be.leuven.leuvengo.repository.ReportSignal;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ReportTrendsTest {

    /** A Wednesday. */
    private static final LocalDate TODAY = LocalDate.of(2026, 11, 18);

    @Test
    void returnsExactlyNDaysOldestFirstIncludingEmptyOnes() {
        List<ReportTrends.Day> days = lastWeek();

        assertThat(days).hasSize(7);
        assertThat(days.getFirst().date()).isEqualTo(LocalDate.of(2026, 11, 12));
        assertThat(days.getLast().date()).isEqualTo(TODAY);
        assertThat(days).allSatisfy(d -> {
            assertThat(d.reports()).isZero();
            assertThat(d.cleanliness()).as("no reports means no score, not a score of 0").isNull();
        });
    }

    @Test
    void averagesEachDaysScores() {
        List<ReportTrends.Day> days = lastWeek(
                report("2026-11-18T08:00:00Z", 20), report("2026-11-18T09:00:00Z", 45), report("2026-11-18T10:00:00Z", 45));

        assertThat(days.getLast()).isEqualTo(new ReportTrends.Day(TODAY, 3, 36.7));
    }

    @Test
    void bucketsByLeuvenCalendarDayNotUtc() {
        // 23:30 UTC on the 17th is already 00:30 on the 18th in Brussels.
        List<ReportTrends.Day> days = lastWeek(report("2026-11-17T23:30:00Z", 50));

        assertThat(days.getLast().reports()).isEqualTo(1);
        assertThat(days.get(5).reports()).isZero();
    }

    @Test
    void ignoresReportsOutsideTheWindow() {
        assertThat(lastWeek(report("2026-11-01T12:00:00Z", 50)))
                .allSatisfy(d -> assertThat(d.reports()).isZero());
    }

    @Test
    void keepsChronologicalOrderAcrossNewYear() {
        assertThat(ReportTrends.lastDays(4, List.of(), LocalDate.of(2027, 1, 2), LeuvenTime.ZONE))
                .extracting(d -> d.date().toString())
                .containsExactly("2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02");
    }

    @Test
    void windowStartsAtMidnightInLeuven() {
        assertThat(ReportTrends.windowStart(7, TODAY, LeuvenTime.ZONE))
                .isEqualTo(Instant.parse("2026-11-11T23:00:00Z"));
    }

    @Test
    void countsReportsPerWeekdayAndHourInLeuvenTime() {
        long[][] counts = ReportTrends.byWeekdayAndHour(List.of(
                // Both 00:xx on Monday in Brussels, though still Sunday in UTC.
                report("2026-11-15T23:10:00Z", 50), report("2026-11-08T23:50:00Z", 50),
                report("2026-11-18T12:00:00Z", 50)), LeuvenTime.ZONE);

        assertThat(counts).hasDimensions(7, 24);
        assertThat(counts[0][0]).isEqualTo(2);
        assertThat(counts[2][13]).isEqualTo(1);
        assertThat(Arrays.stream(counts).flatMapToLong(Arrays::stream).sum()).isEqualTo(3);
    }

    @Test
    void ranksLitterTypesByTheReportsThatMentionThem() {
        List<ReportTrends.TagCount> tags = ReportTrends.topTags(3, List.of(
                tagged("plastic, glass"), tagged("glass,glass"), tagged("paper"), tagged("metal"),
                tagged(null), tagged("")));

        assertThat(tags).containsExactly(
                new ReportTrends.TagCount("glass", 2),
                new ReportTrends.TagCount("metal", 1),
                new ReportTrends.TagCount("paper", 1));
    }

    private static List<ReportTrends.Day> lastWeek(ReportSignal... reports) {
        return ReportTrends.lastDays(7, List.of(reports), TODAY, LeuvenTime.ZONE);
    }

    private static ReportSignal report(String at, int score) {
        return new ReportSignal(Instant.parse(at), score, null);
    }

    private static ReportSignal tagged(String tags) {
        return new ReportSignal(Instant.parse("2026-11-18T12:00:00Z"), 50, tags);
    }
}
