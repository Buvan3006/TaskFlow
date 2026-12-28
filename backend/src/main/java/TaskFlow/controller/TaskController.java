package TaskFlow.controller;

import TaskFlow.dto.TaskRequest;
import TaskFlow.dto.TaskResponse;
import TaskFlow.entity.User;
import TaskFlow.service.TaskService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    // Create a new task
    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            @Valid @RequestBody TaskRequest request,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        TaskResponse response = taskService.createTask(
                request, user.getEmail());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all tasks belonging to the logged-in user
    @GetMapping
    public ResponseEntity<List<TaskResponse>> getAllTasks(
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                taskService.getAllTasks(user.getEmail()));
    }

    // Get a task by ID
    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(
            @PathVariable Long id,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                taskService.getTaskById(id, user.getEmail()));
    }

    // Update an existing task
    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRequest request,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        return ResponseEntity.ok(
                taskService.updateTask(id, request, user.getEmail()));
    }

    // Delete a task
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(
            @PathVariable Long id,
            Authentication authentication) {

        User user = (User) authentication.getPrincipal();

        taskService.deleteTask(id, user.getEmail());

        return ResponseEntity.noContent().build();
    }
}