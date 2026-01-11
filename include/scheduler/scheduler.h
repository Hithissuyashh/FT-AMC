#ifndef SCHEDULER_H
#define SCHEDULER_H
#include "redundancy/task_role.h"
#include "common/types.h"

/* Mission task definition */
typedef struct
{
    int failure_latched;
    task_id_t id;
    const char *name;

    uint8_t priority;    // Lower value = higher priority
    time_ms_t period_ms; // Expected execution interval
    time_ms_t wcet_ms;   // Worst-case execution time

    time_ms_t last_run_time;
    time_ms_t deadline;

    time_ms_t last_heartbeat;       // Last heartbeat timestamp
    time_ms_t heartbeat_timeout_ms; // Allowed silence duration

    task_state_t state;

    void (*task_fn)(void *arg);
    void *task_arg;
    task_role_t role;

} mission_task_t;

/* Scheduler interface */
void scheduler_init(void);
void scheduler_add_task(mission_task_t *task);
void scheduler_run(void);
void scheduler_tick(void);

#endif /* SCHEDULER_H */
