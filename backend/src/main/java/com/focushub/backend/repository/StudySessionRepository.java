package com.focushub.backend.repository;

import com.focushub.backend.model.StudySession;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudySessionRepository extends JpaRepository<StudySession, UUID> {
    Optional<StudySession> findByRoomIdAndActiveTrue(UUID roomId);
    List<StudySession> findByRoomId(UUID roomId);
    List<StudySession> findByActiveTrue();
}
