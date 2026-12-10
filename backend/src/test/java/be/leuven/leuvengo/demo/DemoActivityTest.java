package be.leuven.leuvengo.demo;

import be.leuven.leuvengo.service.GeoUtil;
import be.leuven.leuvengo.service.LeuvenArea;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;

class DemoActivityTest {

    private static final Instant NOW = Instant.parse("2026-11-18T12:00:00Z");
    private static final List<DemoActivity.Event> HISTORY = DemoActivity.plan(NOW, new Random(DemoActivitySeeder.SEED));

    @Test
    void theSameSeedGivesTheSameHistory() {
        assertThat(DemoActivity.plan(NOW, new Random(DemoActivitySeeder.SEED))).isEqualTo(HISTORY);
    }

    @Test
    void everythingHappensInThePastTwoWeeksOldestFirst() {
        assertThat(HISTORY).isSortedAccordingTo(Comparator.comparing(DemoActivity.Event::at));
        assertThat(HISTORY).allSatisfy(e -> assertThat(e.at())
                .isBefore(NOW)
                .isAfter(NOW.minus(DemoActivity.SPAN)));
    }

    @Test
    void reportsAtASpotStayWithinTheHotspotRadiusOfIt() {
        assertThat(reports()).allSatisfy(r -> {
            assertThat(LeuvenArea.contains(r.lat(), r.lng())).isTrue();
            if (r.spot() != null) {
                DemoCity.Street street = DemoCity.street(r.spot());
                assertThat(GeoUtil.distanceMeters(r.lat(), r.lng(), street.lat(), street.lng())).isLessThan(40);
            }
        });
    }

    @Test
    void spotsAreOnlyCleanedUpAfterTheirLastReport() {
        assertThat(DemoActivity.SPOTS).filteredOn(s -> s.cleanedHoursAgo() != null).isNotEmpty().allSatisfy(spot -> {
            assertThat(spot.reports()).as("enough to dispatch a crew").isGreaterThanOrEqualTo(3);
            // Report times vary by up to 20 minutes.
            assertThat(spot.cleanedHoursAgo()).isLessThan(spot.lastHoursAgo());
        });
    }

    @Test
    void aStreetOnlyGetsDirtyAgainAfterItsCleanup() {
        Map<String, List<DemoActivity.Spot>> byStreet = DemoActivity.SPOTS.stream()
                .sorted(Comparator.comparingInt(DemoActivity.Spot::firstHoursAgo).reversed())
                .collect(Collectors.groupingBy(DemoActivity.Spot::street));

        assertThat(byStreet.values()).filteredOn(spots -> spots.size() > 1).isNotEmpty().allSatisfy(spots -> {
            for (int i = 1; i < spots.size(); i++) {
                assertThat(spots.get(i - 1).cleanedHoursAgo()).isGreaterThan(spots.get(i).firstHoursAgo());
            }
        });
    }

    @Test
    void theNewestSpotReportsComeWithAPhotoAndDescription() {
        List<DemoActivity.Report> withPhoto = reports().stream().filter(DemoActivity.Report::photo).toList();
        Instant oldestPhoto = withPhoto.getFirst().at();

        assertThat(withPhoto).hasSize(DemoActivity.PHOTO_REPORTS).allSatisfy(r -> {
            assertThat(r.spot()).isNotNull();
            assertThat(r.description()).isNotBlank();
        });
        assertThat(reports())
                .filteredOn(r -> r.spot() != null && r.at().isAfter(oldestPhoto))
                .allMatch(DemoActivity.Report::photo);
    }

    private static List<DemoActivity.Report> reports() {
        return HISTORY.stream()
                .filter(DemoActivity.Report.class::isInstance).map(DemoActivity.Report.class::cast).toList();
    }
}
