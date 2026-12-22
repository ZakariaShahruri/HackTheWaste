package be.leuven.leuvengo.web;

import be.leuven.leuvengo.repository.StreetSegmentRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class StatsIT {

    @Autowired MockMvc mvc;
    @Autowired StreetSegmentRepository segments;

    @Test
    void theAverageCleanlinessSkipsStreetsWithoutAScore() throws Exception {
        var all = segments.findAll();
        all.forEach(s -> s.setAiCleanlinessScore(null));
        all.get(0).setAiCleanlinessScore(40.0);
        all.get(1).setAiCleanlinessScore(61.0);
        segments.flush();

        mvc.perform(get("/api/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.avgCleanliness").value(50.5));
    }
}
