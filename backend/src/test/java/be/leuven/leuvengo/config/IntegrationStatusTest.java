package be.leuven.leuvengo.config;

import be.leuven.leuvengo.support.TestProperties;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class IntegrationStatusTest {

    @Test
    void aBareDevSetupShowsWhatIsOff() {
        assertThat(IntegrationStatus.summary(TestProperties.defaults())).isEqualTo(
                "Integrations: Gemini OFF, photos get a neutral score; WhatsApp signatures NOT checked, replies off;"
                        + " ML at http://localhost:8000; links in replies off; demo data on");
    }

    @Test
    void aFullDeployShowsWhatIsOnWithoutPrintingAnyKey() {
        String line = IntegrationStatus.summary(TestProperties.with(Map.of(
                "gemini.api-key", "secret-gemini-key",
                "twilio.account-sid", "AC-secret-sid",
                "twilio.auth-token", "secret-token",
                "ml.api-url", "https://ml.example",
                "ml.google-id-token", "true",
                "site-url", "https://leuvengo.example",
                "demo.enabled", "false")));

        assertThat(line).isEqualTo(
                "Integrations: Gemini on (gemini-2.5-flash-lite); WhatsApp signatures checked, replies on;"
                        + " ML at https://ml.example with a Google ID token; links in replies to https://leuvengo.example;"
                        + " demo data off");
        assertThat(line).doesNotContain("secret");
    }
}
