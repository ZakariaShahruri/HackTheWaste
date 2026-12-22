package be.leuven.leuvengo.web;

import be.leuven.leuvengo.domain.Faculty;
import be.leuven.leuvengo.repository.FacultyRepository;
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
class LeaderboardIT {

    @Autowired MockMvc mvc;
    @Autowired FacultyRepository faculties;

    @Test
    void ranksByPointsAndCountsAClanWithoutPointsAsZero() throws Exception {
        faculties.findAll().forEach(f -> f.setPoints(0));
        points("APO", 500);
        points("VTK", 300);
        // Postgres sorts nulls first in a descending order, so this would top the board if left as null.
        points("EKO", null);
        faculties.flush();

        mvc.perform(get("/api/leaderboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].shortCode").value("APO"))
                .andExpect(jsonPath("$[0].rank").value(1))
                .andExpect(jsonPath("$[1].shortCode").value("VTK"))
                .andExpect(jsonPath("$[1].rank").value(2))
                .andExpect(jsonPath("$[?(@.shortCode == 'EKO')].points").value(0))
                .andExpect(jsonPath("$[2].points").value(0));
    }

    private void points(String clan, Integer points) {
        Faculty f = faculties.findByShortCode(clan).orElseThrow();
        f.setPoints(points);
    }
}
