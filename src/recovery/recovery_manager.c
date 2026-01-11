#include <stdio.h>
#include <time.h>

#include "recovery/recovery_manager.h"
#include "monitor/watchdog.h"

extern int telemetry_state_reload_flag;

static time_ms_t recovery_cooldown_until = 0;

static time_ms_t get_time_ms(void)
{
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (time_ms_t)(ts.tv_sec * 1000 +
                       ts.tv_nsec / 1000000);
}

void recovery_manager_init(void)
{
    recovery_cooldown_until = 0;
}

void recovery_manager_attempt(mission_task_t *task)
{
    time_ms_t now = get_time_ms();

    if (now < recovery_cooldown_until)
        return;

    if (task->state != TASK_FAILED)
        return;

    printf("[RECOVERY] Restarting task %s\n", task->name);

    task->state = TASK_READY;
    task->last_run_time = 0;

    telemetry_state_reload_flag = 1;

    recovery_cooldown_until = now + 2000;

    watchdog_kick();

    printf("[RECOVERY] Task %s recovered and resumed\n", task->name);
}
