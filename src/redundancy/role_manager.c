#include <stdio.h>
#include "redundancy/role_manager.h"

/* Internal role holders */
static mission_task_t *primary   = NULL;
static mission_task_t *secondary = NULL;

/*
 * Initialize roles at system startup
 */
void role_manager_init(mission_task_t *task_a, mission_task_t *task_b)
{
    primary   = task_a;
    secondary = task_b;

    primary->role   = ROLE_PRIMARY;
    secondary->role = ROLE_SECONDARY;

    /* Human-readable logs */
    printf("[ROLE] %s is PRIMARY\n", primary->name);
    printf("[ROLE] %s is SECONDARY\n", secondary->name);

    /* Machine-readable events (authoritative) */
    printf("[EVENT] ROLE_PRIMARY %s\n", primary->name);
    printf("[EVENT] ROLE_SECONDARY %s\n", secondary->name);
}

/*
 * Monitor role health and perform deterministic role switch
 */
void role_manager_update(void)
{
    /* Only act on a latched primary failure */
    if (!primary || !primary->failure_latched)
        return;

    printf("[ROLE] PRIMARY failed — switching roles\n");

    /* Swap roles */
    mission_task_t *tmp = primary;
    primary   = secondary;
    secondary = tmp;

    primary->role   = ROLE_PRIMARY;
    secondary->role = ROLE_SECONDARY;

    /* Clear failure latch AFTER switch */
    primary->failure_latched = 0;

    /* Human-readable logs */
    printf("[ROLE] %s is PRIMARY\n", primary->name);
    printf("[ROLE] %s is SECONDARY\n", secondary->name);

    /* Authoritative role events */
    printf("[EVENT] ROLE_PRIMARY %s\n", primary->name);
    printf("[EVENT] ROLE_SECONDARY %s\n", secondary->name);
}
