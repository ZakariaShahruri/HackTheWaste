package be.leuven.leuvengo.service;

import be.leuven.leuvengo.config.LeuvenGoProperties;
import be.leuven.leuvengo.net.GoogleIdTokens;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Asks the ML service how likely litter is across Leuven at a given time. */
@Service
public class PredictionService {

    private static final Logger log = LoggerFactory.getLogger(PredictionService.class);
    private static final DateTimeFormatter ISO = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    /** The area the model was trained on. */
    private static final GeoBox GRID_AREA = new GeoBox(50.855, 50.905, 4.670, 4.730);

    /** A week of hours at the usual grid size, with room to spare; a grid is at most a few hundred kB. */
    private static final int CACHED_ANSWERS = 200;

    private final String mlApiUrl;
    private final Optional<GoogleIdTokens> idTokens;
    private final JsonMapper mapper;
    /**
     * The model is fixed for the life of this instance, so an answer for the same time and
     * grid never changes. Dragging the forecast's hour slider back and forth asks for the
     * same few hours over and over, each a round trip to a service that may be asleep.
     */
    private final Map<Ask, Object> answers = recentlyUsed(CACHED_ANSWERS);
    /**
     * HTTP/1.1 on purpose: over plain http the JDK client otherwise tries an
     * h2c upgrade, which uvicorn rejects, dropping the request body (422).
     */
    private final HttpClient http = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(2))
            .build();

    public PredictionService(LeuvenGoProperties props, GoogleIdTokens idTokens, JsonMapper mapper) {
        this.mlApiUrl = props.ml().apiUrl();
        this.idTokens = props.ml().googleIdToken() ? Optional.of(idTokens) : Optional.empty();
        this.mapper = mapper;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record PredictPoint(double lat, double lng, double likelihood) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record GridResponse(List<PredictPoint> points) {}

    /** The highest likelihood in the city at {@code hour}, and the known spot closest to it. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record HourPeak(int hour, double likelihood, String near) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    private record ProfileResponse(List<HourPeak> hours) {}

    /**
     * A {@code steps} x {@code steps} grid of likelihoods for Leuven local time {@code at},
     * or empty when the ML service can't be reached.
     */
    public Optional<List<PredictPoint>> predictGrid(LocalDateTime at, int steps) {
        return ask("/predict/grid", at, steps, GridResponse.class).map(GridResponse::points);
    }

    /** That same grid's peak for each hour of {@code date}, or empty when the ML service can't be reached. */
    public Optional<List<HourPeak>> predictProfile(LocalDate date, int steps) {
        return ask("/predict/profile", date.atStartOfDay(), steps, ProfileResponse.class).map(ProfileResponse::hours);
    }

    private record Ask(String path, LocalDateTime at, int steps) {}

    private <T> Optional<T> ask(String path, LocalDateTime at, int steps, Class<T> type) {
        Ask key = new Ask(path, at, steps);
        Object known = answers.get(key);
        if (known != null) return Optional.of(type.cast(known));

        Optional<T> answer = askModel(path, at, steps, type);
        answer.ifPresent(a -> answers.put(key, a));
        return answer;
    }

    private static <K, V> Map<K, V> recentlyUsed(int max) {
        return Collections.synchronizedMap(new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > max;
            }
        });
    }

    private <T> Optional<T> askModel(String path, LocalDateTime at, int steps, Class<T> type) {
        try {
            String body = mapper.writeValueAsString(Map.of(
                    "time", at.format(ISO),
                    "lat_min", GRID_AREA.latMin(),
                    "lat_max", GRID_AREA.latMax(),
                    "lng_min", GRID_AREA.lngMin(),
                    "lng_max", GRID_AREA.lngMax(),
                    "lat_steps", steps,
                    "lng_steps", steps));
            HttpRequest.Builder request = HttpRequest.newBuilder()
                    .uri(URI.create(mlApiUrl + path))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .timeout(Duration.ofSeconds(10));
            if (idTokens.isPresent()) {
                request.header("Authorization", "Bearer " + idTokens.get().forAudience(mlApiUrl));
            }

            HttpResponse<String> response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                log.warn("ML service returned HTTP {}", response.statusCode());
                return Optional.empty();
            }
            return Optional.of(mapper.readValue(response.body(), type));
        } catch (IOException | JacksonException e) {
            log.warn("ML service unavailable: {}", e.getMessage());
            return Optional.empty();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return Optional.empty();
        }
    }
}
