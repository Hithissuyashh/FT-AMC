#include <stdio.h>
#include <unistd.h>
#include <string.h>

#include "scheduler/scheduler.h"
#include "monitor/watchdog.h"
#include "monitor/health_monitor.h"
#include "recovery/recovery_manager.h"

#include "state/telemetry_state.h"
#include "state/checkpoint.h"

#include "redundancy/task_role.h"
#include "redundancy/role_manager.h"

int telemetry_state_reload_flag = 0;

void telemetry_task(void *arg)
{
    mission_task_t *task = (mission_task_t *)arg;

    static telemetry_state_t state;
    static int state_loaded = 0;

    if (telemetry_state_reload_flag)
    {
        state_loaded = 0;
        telemetry_state_reload_flag = 0;
    }

    if (!state_loaded)
    {
        if (checkpoint_load(&state))
        {
            printf("[CHECKPOINT] %s restored (run_count=%u)\n",
                   task->name, state.run_count);
        }
        else
        {
            memset(&state, 0, sizeof(state));
            printf("[CHECKPOINT] %s cold start\n", task->name);
        }
        state_loaded = 1;
    }

    state.run_count++;

    printf("[EVENT] TASK_RUNNING %s %u\n",
           task->name, state.run_count);

    /* Fault injection ONLY on PRIMARY */
    if (task->role == ROLE_PRIMARY &&
        state.run_count == 5 &&
        !state.fault_injected)
    {
        state.fault_injected = 1;
        checkpoint_save(&state);

        printf("[FAULT INJECTOR] %s stopped responding\n", task->name);
        sleep(3);
        return;
    }

    /* SECONDARY: shadow mode */
    if (task->role == ROLE_SECONDARY)
    {
        checkpoint_save(&state);
        return;
    }

    /* PRIMARY: authoritative */
    watchdog_kick();
    checkpoint_save(&state);
}

int main(void)
{
    mission_task_t telemetry_A = {
        .id = 1,
        .name = "Telemetry-A",
        .priority = 1,
        .period_ms = 1000,
        .wcet_ms = 50,
        .state = TASK_READY,
        .failure_latched = 0,
        .task_fn = telemetry_task,
        .task_arg = &telemetry_A};

    mission_task_t telemetry_B = {
        .id = 2,
        .name = "Telemetry-B",
        .priority = 1,
        .period_ms = 1000,
        .wcet_ms = 50,
        .state = TASK_READY,
        .failure_latched = 0,
        .task_fn = telemetry_task,
        .task_arg = &telemetry_B};

    scheduler_init();
    watchdog_init();
    health_monitor_init();
    recovery_manager_init();
    checkpoint_init();

    scheduler_add_task(&telemetry_A);
    scheduler_add_task(&telemetry_B);

    role_manager_init(&telemetry_A, &telemetry_B);

    while (1)
    {
        scheduler_tick();
        health_monitor_check();
        role_manager_update();
        recovery_manager_attempt(&telemetry_A);
        recovery_manager_attempt(&telemetry_B);
    }

    return 0;
}
