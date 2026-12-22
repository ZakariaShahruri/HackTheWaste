package be.leuven.leuvengo.security;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.MethodParameter;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.mvc.method.RequestMappingInfo;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.util.Arrays;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Every API endpoint either needs a login or is listed here as public on purpose, so a
 * new endpoint can't end up open to anyone by accident.
 */
@SpringBootTest
class EndpointAccessTest {

    private static final Set<String> PUBLIC_ON_PURPOSE = Set.of(
            // The city's read-only dashboards, map and feed: the demo works without an account.
            "GET /api/stats", "GET /api/hotspots", "GET /api/hotspots/active", "GET /api/segments",
            "GET /api/faculties", "GET /api/leaderboard", "GET /api/work-orders", "GET /api/rewards",
            "GET /api/feed", "GET /api/predictions/grid", "GET /api/predictions/profile",
            "GET /api/photos/{id}",
            // How an account comes to exist.
            "POST /api/auth/register", "POST /api/auth/login",
            // Reporting without an account is allowed; it is rate limited and checked by Gemini.
            "POST /api/demo-reports",
            // Twilio can't log in: every call must carry a valid Twilio signature instead.
            "POST /api/whatsapp/webhook");

    @Autowired
    @Qualifier("requestMappingHandlerMapping")
    RequestMappingHandlerMapping mappings;

    @Test
    void everyEndpointWithoutALoginIsPublicOnPurpose() {
        Set<String> open = new TreeSet<>();
        for (Map.Entry<RequestMappingInfo, HandlerMethod> e : mappings.getHandlerMethods().entrySet()) {
            if (needsLogin(e.getValue())) continue;
            for (String path : e.getKey().getPatternValues()) {
                if (!path.startsWith("/api/")) continue;
                e.getKey().getMethodsCondition().getMethods().forEach(m -> open.add(m + " " + path));
            }
        }
        assertThat(open).containsExactlyInAnyOrderElementsOf(PUBLIC_ON_PURPOSE);
    }

    private static boolean needsLogin(HandlerMethod handler) {
        return Arrays.stream(handler.getMethodParameters())
                .map((MethodParameter p) -> p.getParameterAnnotation(CurrentUser.class))
                .anyMatch(user -> user != null && user.required());
    }
}
