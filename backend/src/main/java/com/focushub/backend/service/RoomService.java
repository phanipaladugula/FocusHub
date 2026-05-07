package com.focushub.backend.service;

import com.focushub.backend.common.ApiException;
import com.focushub.backend.dto.room.CreateRoomRequest;
import com.focushub.backend.dto.room.RoomResponse;
import com.focushub.backend.model.RoomType;
import com.focushub.backend.model.StudyRoom;
import com.focushub.backend.repository.StudyRoomRepository;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class RoomService {

    private final StudyRoomRepository roomRepository;

    public RoomService(StudyRoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public RoomResponse createRoom(UUID hostId, CreateRoomRequest request) {
        StudyRoom room = new StudyRoom();
        room.setName(request.name());
        room.setDescription(request.description());
        room.setHostId(hostId);
        room.setPrivateRoom(request.privateRoom());
        room.setMaxMembers(request.maxMembers());
        room.setRoomType(request.roomType() == null ? RoomType.POMODORO : request.roomType());
        room.setTags(request.tags());
        room.setInviteCode(generateInviteCode());
        roomRepository.save(room);
        return toResponse(room);
    }

    public List<RoomResponse> listRooms() {
        return roomRepository.findByPrivateRoomFalseOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    public RoomResponse getRoom(UUID roomId) {
        return toResponse(findRoom(roomId));
    }

    public RoomResponse joinRoom(UUID roomId) {
        StudyRoom room = findRoom(roomId);
        return toResponse(room);
    }

    public RoomResponse joinByInviteCode(String inviteCode) {
        StudyRoom room = roomRepository.findByInviteCode(inviteCode.trim().toUpperCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite code not found"));
        return toResponse(room);
    }

    private StudyRoom findRoom(UUID roomId) {
        return roomRepository.findById(roomId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Room not found"));
    }

    private RoomResponse toResponse(StudyRoom room) {
        return new RoomResponse(
                room.getId(),
                room.getName(),
                room.getDescription(),
                room.getHostId(),
                room.isPrivateRoom(),
                room.getMaxMembers(),
                room.getRoomType(),
                room.getTags(),
                room.getInviteCode(),
                room.getCreatedAt()
        );
    }

    private String generateInviteCode() {
        String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        StringBuilder builder = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            builder.append(alphabet.charAt(ThreadLocalRandom.current().nextInt(alphabet.length())));
        }
        return builder.toString();
    }
}
