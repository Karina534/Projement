package org.project.projemento.repository;

import org.project.projemento.domain.entity.Notification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    @EntityGraph(attributePaths = {"actor", "project", "task"})
    List<Notification> findByRecipientEmail(String email, Pageable pageable);

    @EntityGraph(attributePaths = {"actor", "project", "task"})
    List<Notification> findByRecipientEmailAndReadAtIsNull(String email, Pageable pageable);

    long countByRecipientEmailAndReadAtIsNull(String email);

    @EntityGraph(attributePaths = {"actor", "project", "task"})
    Optional<Notification> findByIdAndRecipientEmail(Long id, String email);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query(value = """
            update notifications
               set read_at = :readAt
             where recipient_id = (select id from users where email = :email)
               and read_at is null
            """, nativeQuery = true)
    int markAllReadByRecipientEmail(@Param("email") String email, @Param("readAt") Instant readAt);
}
