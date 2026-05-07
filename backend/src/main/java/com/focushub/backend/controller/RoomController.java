package com.focushub.backend.controller;

import com.focushub.backend.common.SecurityUtils;
import com.focushub.backend.dto.room.CreateRoomRequest;
import com.focushub.backend.dto.room.JoinPrivateRoomRequest;
import com.focushub.backend.dto.room.RoomResponse;
import com.focushub.backend.service.RoomService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @PostMapping
    public RoomResponse createRoom(@RequestBody @Valid CreateRoomRequest request) {
        return roomService.createRoom(SecurityUtils.currentUserId(), request);
    }

    @GetMapping
    public List<RoomResponse> listRooms() {
        return roomService.listRooms();
    }

    @GetMapping("/{id}")
    public RoomResponse getRoom(@PathVariable UUID id) {
        return roomService.getRoom(id);
    }

    @PostMapping("/{id}/join")
    public RoomResponse joinRoom(@PathVariable UUID id) {
        return roomService.joinRoom(id);
    }

    @PostMapping("/join-by-code")
    public RoomResponse joinByCode(@RequestBody @Valid JoinPrivateRoomRequest request) {
        return roomService.joinByInviteCode(request.inviteCode());
    }
}
