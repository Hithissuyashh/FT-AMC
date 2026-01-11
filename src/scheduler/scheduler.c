#include <stdio.h>
#include <string.h>
#include <time.h>
#include "scheduler/scheduler.h"
#include "monitor/health_monitor.h"

#define MAX_TASKS 10

mission_task_t *task_list[MAX_TASKS];
uint8_t task_count = 0;


static time_ms_t get_time_ms(void)
{
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (time_ms_t)(ts.tv_sec * 1000 + ts.tv_nsec / 1000000);
}

void scheduler_init(void)
{
    task_count = 0;
    memset(task_list, 0, sizeof(task_list));
}

void scheduler_add_task(mission_task_t *task)
{
    if (task_count < MAX_TASKS) {
        task_list[task_count++] = task;
    }
}

void scheduler_tick(void)
{
    time_ms_t now = get_time_ms();

    for (uint8_t i = 0; i < task_count; i++) {
        mission_task_t *task = task_list[i];

        if (task->state == TASK_READY &&
            (now - task->last_run_time) >= task->period_ms) {

            task->state = TASK_RUNNING;
            task->last_run_time = now;

            task->task_fn(task->task_arg);
            

            task->state = TASK_READY;
        }
    }
}

void scheduler_run(void)
{
    while (1) {
        scheduler_tick();
    }
}
