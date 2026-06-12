package org.project.projemento.domain.enums;

public enum BoardColumnType {
    BACKLOG("Бэклог", 0),
    TODO("К выполнению", 1),
    IN_PROGRESS("В работе", 2),
    REVIEW("На проверке", 3),
    DONE("Готово", 4);

    private final String title;
    private final int position;

    BoardColumnType(String title, int position) {
        this.title = title;
        this.position = position;
    }

    public String getTitle() {
        return title;
    }

    public int getPosition() {
        return position;
    }
}
