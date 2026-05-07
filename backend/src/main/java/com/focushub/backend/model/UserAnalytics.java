package com.focushub.backend.model;

import com.focushub.backend.common.model.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "user_analytics")
public class UserAnalytics extends BaseEntity {

    @Column(nullable = false)
    private UUID userId;

    @Column(name = "study_day", nullable = false)
    private LocalDate day;

    private int focusMinutes;

    private int sessionsCompleted;

    private int roomsJoined;
}
