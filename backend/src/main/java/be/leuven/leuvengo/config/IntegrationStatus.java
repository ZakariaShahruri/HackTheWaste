package be.leuven.leuvengo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * One startup line saying which outside services are switched on. Each of them is
 * optional, so a deploy with a missing key still starts, and this makes it obvious.
 */
@Component
class IntegrationStatus {

    private static final Logger log = LoggerFactory.getLogger(IntegrationStatus.class);

    private final LeuvenGoProperties props;

    IntegrationStatus(LeuvenGoProperties props) {
        this.props = props;
    }

    @EventListener(ApplicationReadyEvent.class)
    void logIt() {
        log.info(summary(props));
    }

    static String summary(LeuvenGoProperties p) {
        return "Integrations: Gemini " + (p.gemini().enabled() ? "on (" + p.gemini().model() + ")" : "OFF, photos get a neutral score")
                + "; WhatsApp signatures " + (p.twilio().authToken().isBlank() ? "NOT checked" : "checked")
                + ", replies " + (p.twilio().hasCredentials() ? "on" : "off")
                + "; ML at " + p.ml().apiUrl() + (p.ml().googleIdToken() ? " with a Google ID token" : "")
                + "; links in replies " + (p.siteUrl().isBlank() ? "off" : "to " + p.siteUrl())
                + "; demo data " + (p.demo().enabled() ? "on" : "off");
    }
}
