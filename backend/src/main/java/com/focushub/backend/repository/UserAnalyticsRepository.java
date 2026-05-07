package com.focushub.backend.repository;

import com.focushub.backend.model.UserAnalytics;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAnalyticsRepository extends JpaRepository<UserAnalytics, UUID> {
    List<UserAnalytics> findByUserIdOrderByDayAsc(UUID userId);
}
