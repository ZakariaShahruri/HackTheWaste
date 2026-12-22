package be.leuven.leuvengo.repository;

import be.leuven.leuvengo.domain.StreetSegment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface StreetSegmentRepository extends JpaRepository<StreetSegment, Long> {

    @EntityGraph(attributePaths = "faculty")
    List<StreetSegment> findAllByOrderByNameAsc();

    @Query("""
            select s from StreetSegment s
            where s.centerLat between :latMin and :latMax
              and s.centerLng between :lngMin and :lngMax
            """)
    List<StreetSegment> findInBox(double latMin, double latMax, double lngMin, double lngMax);

    /** Empty when no street has a score yet. */
    @Query("select avg(s.aiCleanlinessScore) from StreetSegment s")
    Optional<Double> averageCleanliness();
}
