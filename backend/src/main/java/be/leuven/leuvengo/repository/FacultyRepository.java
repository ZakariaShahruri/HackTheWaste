package be.leuven.leuvengo.repository;

import be.leuven.leuvengo.domain.Faculty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByShortCode(String shortCode);

    List<Faculty> findAllByOrderByShortCodeAsc();

    /** Most points first. A clan with no points yet counts as zero, rather than sorting first as null would in Postgres. */
    @Query("select f from Faculty f order by coalesce(f.points, 0) desc, f.id")
    List<Faculty> findAllByPointsDesc();

    long countByPointsGreaterThan(int points);
}
