package com.focushub.backend.model;

import com.focushub.backend.common.model.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "sessions")
public class StudySession extends BaseEntity {

    @Column(nullable = false)
    private UUID roomId;

    @Column(nullable = false)
    private Instant startedAt;

    private Instant endedAt;

    private Integer durationMinutes;

    @Column(nullable = false)
    private boolean active;
}
