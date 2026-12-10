package be.leuven.leuvengo.service;

import be.leuven.leuvengo.repository.ReportSignal;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.Arrays;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.function.Function;
import java.util.stream.Collectors;

/** Groups reports by day, by hour of the week and by litter type, for the dashboard charts. */
public final class ReportTrends {

    /** {@code cleanliness} is the day's mean score, or null on a day without reports. */
    public record Day(LocalDate date, long reports, Double cleanliness) {}

    public record TagCount(String tag, long reports) {}

    private ReportTrends() {}

    /** Start of the oldest day included in {@link #lastDays}. */
    public static Instant windowStart(int days, LocalDate today, ZoneId zone) {
        return today.minusDays(days - 1L).atStartOfDay(zone).toInstant();
    }

    /** The last {@code days} calendar days, oldest first, including days without reports. */
    public static List<Day> lastDays(int days, Collection<ReportSignal> reports, LocalDate today, ZoneId zone) {
        Map<LocalDate, List<ReportSignal>> byDate = reports.stream()
                .collect(Collectors.groupingBy(r -> r.reportedAt().atZone(zone).toLocalDate()));
        return today.minusDays(days - 1L).datesUntil(today.plusDays(1))
                .map(date -> day(date, byDate.getOrDefault(date, List.of())))
                .toList();
    }

    private static Day day(LocalDate date, List<ReportSignal> reports) {
        OptionalDouble mean = reports.stream().mapToInt(ReportSignal::cleanlinessScore).average();
        return new Day(date, reports.size(), mean.isPresent() ? Math.round(mean.getAsDouble() * 10) / 10.0 : null);
    }

    /** Report counts as {@code [weekday][hour]}, weekday 0 = Monday. */
    public static long[][] byWeekdayAndHour(Collection<ReportSignal> reports, ZoneId zone) {
        long[][] counts = new long[7][24];
        for (ReportSignal report : reports) {
            ZonedDateTime at = report.reportedAt().atZone(zone);
            counts[at.getDayOfWeek().ordinal()][at.getHour()]++;
        }
        return counts;
    }

    /** The {@code limit} most reported litter types, most common first. */
    public static List<TagCount> topTags(int limit, Collection<ReportSignal> reports) {
        return reports.stream()
                .map(ReportSignal::signalTags)
                .filter(tags -> tags != null && !tags.isBlank())
                .flatMap(tags -> Arrays.stream(tags.split(",")).map(String::strip).distinct())
                .filter(tag -> !tag.isEmpty())
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
                .entrySet().stream()
                .map(e -> new TagCount(e.getKey(), e.getValue()))
                .sorted(Comparator.comparingLong(TagCount::reports).reversed().thenComparing(TagCount::tag))
                .limit(limit)
                .toList();
    }
}
