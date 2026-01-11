#ifndef TYPES_H
#define TYPES_H

#include <stdint.h>
#include <time.h>

/* Task execution states */
typedef enum {
    TASK_READY,
    TASK_RUNNING,
    TASK_BLOCKED,
    TASK_FAILED,
    TASK_RECOVERING
} task_state_t;

/* Unique Task ID */
typedef uint32_t task_id_t;

/* Time in milliseconds */
typedef uint64_t time_ms_t;

#endif
