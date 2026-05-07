package com.focushub.backend.repository;

import com.focushub.backend.model.StudyRoom;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudyRoomRepository extends JpaRepository<StudyRoom, UUID> {
    List<StudyRoom> findByPrivateRoomFalseOrderByCreatedAtDesc();
    List<StudyRoom> findByHostId(UUID hostId);
    Optional<StudyRoom> findByInviteCode(String inviteCode);
}
