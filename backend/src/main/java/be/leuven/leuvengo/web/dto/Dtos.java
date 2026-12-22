package be.leuven.leuvengo.web.dto;

import be.leuven.leuvengo.domain.*;
import be.leuven.leuvengo.service.ReportTrends;
import org.springframework.data.domain.Page;

import java.time.Instant;
import java.util.List;

/** Lightweight, JSON-friendly snapshots of domain entities. */
public final class Dtos {

    private Dtos() {}

    public record HotspotDto(Long id, Double lat, Double lng, Double cleanliness,
                             Integer reportCount, String status, String label,
                             String segmentName, Instant createdAt, Instant lastUpdatedAt) {}

    public record StreetSegmentDto(Long id, String name, String district,
                                   Double lat, Double lng, Double aiCleanlinessScore,
                                   Integer recentReportCount, String facultyShortCode,
                                   String facultyName, String facultyColor,
                                   Instant lastEvaluatedAt) {}

    public record FacultyDto(Long id, String name, String shortCode, String color,
                             String emoji, Integer members, Integer points,
                             String territoryGeoJson) {}

    public record LeaderboardEntry(Long id, String name, String shortCode,
                                   String color, String emoji, Integer points,
                                   Integer rank) {}

    public record WorkOrderDto(Long id, String planonRef, Long hotspotId,
                               String status, String priority, String crew,
                               String summary, Double lat, Double lng,
                               Instant createdAt, Instant dispatchedAt,
                               Instant completedAt) {}

    public record RewardItemDto(Long id, String title, String description, String sponsor,
                                String imageRef, String category, Integer costPoints,
                                Integer stock) {}

    public record RedemptionDto(Long id, Long rewardId, String title, String sponsor,
                                String voucherCode, int costPoints, Instant redeemedAt) {}

    /**
     * {@code days}, {@code topTags} and {@code reportsByWeekdayHour} cover the same
     * last 14 calendar days in Leuven; {@code reportsByWeekdayHour[0]} is Monday.
     */
    public record StatsDto(long totalReports, long totalHotspots, long openHotspots,
                           long totalOrders, long dispatchedOrders, long completedOrders,
                           double avgCleanliness,
                           List<ReportTrends.Day> days,
                           List<ReportTrends.TagCount> topTags,
                           long[][] reportsByWeekdayHour,
                           List<HotspotDto> topHotspots) {}

    /**
     * One photo report in the public feed: no personal data, and coordinates
     * rounded to roughly 10 m.
     */
    public record FeedItemDto(
            Long id, String username,
            String facultyShortCode, String facultyEmoji, String facultyColor,
            String photoUrl, Double lat, Double lng, String segmentName,
            Integer cleanlinessScore, Integer userRating, String tags, String description,
            Instant reportedAt) {}

    /** One page of results, in a fixed shape: Spring Data's own {@code PageImpl} JSON isn't promised to stay stable. */
    public record PageDto<T>(List<T> content, int number, int size, long totalElements, int totalPages, boolean last) {

        public static <T> PageDto<T> of(Page<T> page) {
            return new PageDto<>(page.getContent(), page.getNumber(), page.getSize(),
                    page.getTotalElements(), page.getTotalPages(), page.isLast());
        }
    }

    public static HotspotDto of(Hotspot h) {
        return new HotspotDto(
                h.getId(), h.getCenterLat(), h.getCenterLng(), h.getMeanCleanliness(),
                h.getReportCount(),
                h.getStatus() != null ? h.getStatus().name() : null,
                h.getLabel(),
                h.getStreetSegment() != null ? h.getStreetSegment().getName() : null,
                h.getCreatedAt(), h.getLastUpdatedAt());
    }

    public static StreetSegmentDto of(StreetSegment s) {
        Faculty f = s.getFaculty();
        return new StreetSegmentDto(
                s.getId(), s.getName(), s.getDistrict(), s.getCenterLat(), s.getCenterLng(),
                s.getAiCleanlinessScore(), s.getRecentReportCount(),
                f != null ? f.getShortCode() : null,
                f != null ? f.getName() : null,
                f != null ? f.getColor() : null,
                s.getLastEvaluatedAt());
    }

    public static FacultyDto of(Faculty f) {
        return new FacultyDto(f.getId(), f.getName(), f.getShortCode(), f.getColor(),
                f.getEmoji(), f.getMembers(), f.getPoints(), f.getTerritoryGeoJson());
    }

    public static WorkOrderDto of(WorkOrder w) {
        Hotspot h = w.getHotspot();
        return new WorkOrderDto(
                w.getId(), w.getPlanonRef(),
                h != null ? h.getId() : null,
                w.getStatus() != null ? w.getStatus().name() : null,
                w.getPriority() != null ? w.getPriority().name() : null,
                w.getCrew(), w.getSummary(),
                h != null ? h.getCenterLat() : null,
                h != null ? h.getCenterLng() : null,
                w.getCreatedAt(), w.getDispatchedAt(), w.getCompletedAt());
    }

    public static RewardItemDto of(RewardItem r) {
        return new RewardItemDto(r.getId(), r.getTitle(), r.getDescription(),
                r.getSponsor(), r.getImageRef(), r.getCategory(),
                r.getCostPoints(), r.getStock());
    }

    public static RedemptionDto of(Redemption r) {
        RewardItem reward = r.getReward();
        return new RedemptionDto(r.getId(), reward.getId(), reward.getTitle(), reward.getSponsor(),
                r.getVoucherCode(), r.getCostPoints(), r.getRedeemedAt());
    }

    /** 4 decimals is about 11 m north-south and 7 m east-west in Leuven. */
    static Double coarse(Double degrees) {
        return degrees == null ? null : Math.round(degrees * 10_000) / 10_000.0;
    }

    public static FeedItemDto feedItem(Report r) {
        Faculty f = r.getCreditedFaculty();
        StreetSegment street = r.getHotspot() == null ? null : r.getHotspot().getStreetSegment();
        return new FeedItemDto(
                r.getId(), reporterLabel(r.getSource()),
                f != null ? f.getShortCode() : null,
                f != null ? f.getEmoji() : null,
                f != null ? f.getColor() : null,
                r.getPhotoUrl(), coarse(r.getLat()), coarse(r.getLng()),
                street != null ? street.getName() : null,
                r.getCleanlinessScore(), CleanlinessScale.toRating(r.getCleanlinessScore()),
                r.getSignalTags(), r.getAiDescription(), r.getReportedAt());
    }

    /** Reporters stay anonymous; the feed only says which channel a report came through. */
    private static String reporterLabel(Report.Source source) {
        return switch (source) {
            case WHATSAPP -> "WhatsApp reporter";
            case WEB -> "Web reporter";
            case DEMO -> "Leuven Go demo";
        };
    }
}
