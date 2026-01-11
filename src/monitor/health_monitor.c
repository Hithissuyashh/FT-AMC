#include <stdio.h>
#include <time.h>

#include "monitor/health_monitor.h"
#include "monitor/watchdog.h"

static uint64_t get_time_ms(void)
{
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)(ts.tv_sec * 1000 +
                      ts.tv_nsec / 1000000);
}

void health_monitor_init(void)
{
    /* nothing needed */
}

void health_monitor_check(void)
{
    extern mission_task_t *task_list[];
    extern uint8_t task_count;

    if (task_count == 0)
        return;

    mission_task_t *task = task_list[0];
    uint64_t now = get_time_ms();

    if ((now - watchdog_last_kick_time_ms) > 2000)
    {

        if (!task->failure_latched)
        {
            printf("[EVENT] TASK_FAILED %s\n", task->name);

            task->state = TASK_FAILED;
            task->failure_latched = 1; /* 🔒 LATCH */
        }
    }
}
